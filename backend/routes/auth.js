const { Router } = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = Router();

// Render sets RENDER=true. In production the frontend is served by this same
// server, so a relative "/" works; locally, send users back to the Vite dev server.
const IS_PROD = process.env.NODE_ENV === "production" || Boolean(process.env.RENDER);
const CLIENT_URL = IS_PROD ? "" : process.env.CLIENT_URL || "http://localhost:5173";

const issueCookie = (res, user) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: IS_PROD,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"], session: false })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${CLIENT_URL}/`,
  }),
  (req, res) => {
    issueCookie(res, req.user);
    res.redirect(`${CLIENT_URL}/`);
  }
);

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