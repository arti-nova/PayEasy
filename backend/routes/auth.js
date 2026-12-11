const { Router } = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = Router();

const CLIENT_URL =
  process.env.NODE_ENV === "production" ? "" : process.env.CLIENT_URL || "http://localhost:5173";

const issueCookie = (res, user) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const oauth = (provider, scope) => {
  router.get(`/${provider}`, passport.authenticate(provider, { scope, session: false }));
  router.get(
    `/${provider}/callback`,
    passport.authenticate(provider, {
      session: false,
      failureRedirect: `${CLIENT_URL}/`,
    }),
    (req, res) => {
      issueCookie(res, req.user);
      res.redirect(`${CLIENT_URL}/`);
    }
  );
};

oauth("google", ["profile", "email"]);
oauth("github", ["user:email"]);
// oauth("gitlab", ["read_user"]);

router.get("/me", async (req, res) => {
  try {
    const { id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    const user = await User.findById(id).select("name email");
    if (!user) return res.status(401).json({ message: "Not logged in" });
    res.json(user);
  } catch {
    res.status(401).json({ message: "Not logged in" });
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie("token");
  res.json({ ok: true });
});

module.exports = router;