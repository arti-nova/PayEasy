const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, lowercase: true, unique: true, sparse: true },
    passwordHash: String, // empty for OAuth-only users
    googleId: String,
    githubId: String,
    gitlabId: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);