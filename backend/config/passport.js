const passport = require("passport");
const { Strategy: GoogleStrategy } = require("passport-google-oauth20");
const { Strategy: GithubStrategy } = require("passport-github2");
const User = require("../models/User");

async function findOrCreate(idField, profile) {
  // Only trust an email the provider has verified
  const email = profile.emails
    ?.find((e) => e.verified === true || e.verified === "true")
    ?.value?.toLowerCase();

  let user = await User.findOne({ [idField]: profile.id });
  if (user) return user;

  // Link to an existing account only through a verified email
  if (email) {
    user = await User.findOne({ email });
    if (user) {
      user[idField] = profile.id;
      return user.save();
    }
  }

  return User.create({
    name: profile.displayName || profile.username || "User",
    email, // undefined when there is no verified email
    [idField]: profile.id,
  });
}

function register(Strategy, idField, options) {
  passport.use(
    new Strategy(options, async (_at, _rt, profile, done) => {
      try {
        done(null, await findOrCreate(idField, profile));
      } catch (err) {
        done(err);
      }
    })
  );
}

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  register(GoogleStrategy, "googleId", {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback",
  });
} else {
  console.warn("Google login disabled: GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET not set");
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  register(GithubStrategy, "githubId", {
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: "/api/auth/github/callback",
    scope: ["user:email"],
  });
} else {
  console.warn("GitHub login disabled: GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET not set");
}