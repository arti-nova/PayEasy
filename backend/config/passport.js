const passport = require("passport");
const { Strategy: GoogleStrategy } = require("passport-google-oauth20");
const { Strategy: GithubStrategy } = require("passport-github2");
const User = require("../models/User");

async function findOrCreate(idField, profile) {
  const email = (
    profile.emails?.find((e) => e.verified)?.value ?? profile.emails?.[0]?.value
  )?.toLowerCase();

  let user = await User.findOne({ [idField]: profile.id });
  if (user) return user;

  if (email) {
    user = await User.findOne({ email });
    if (user) {
      user[idField] = profile.id;
      return user.save();
    }
  }
  return User.create({
    name: profile.displayName || profile.username,
    email,
    [idField]: profile.id,
  });
}

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/api/auth/google/callback",
    },
    async (_at, _rt, profile, done) => {
      try {
        done(null, await findOrCreate("googleId", profile));
      } catch (err) {
        done(err);
      }
    }
  )
);

passport.use(
  new GithubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: "/api/auth/github/callback",
      scope: ["user:email"],
    },
    async (_at, _rt, profile, done) => {
      try {
        done(null, await findOrCreate("githubId", profile));
      } catch (err) {
        done(err);
      }
    }
  )
);