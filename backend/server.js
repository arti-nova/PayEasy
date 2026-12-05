require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const passport = require("passport");
const mongoose = require("mongoose");
require("./config/passport"); // registers the Google strategy
const { getAccessToken } = require("./paypal");
const invoiceRoutes = require("./routes/invoices");
const webhookRoutes = require("./routes/webhooks");
const forecastRoutes = require("./routes/forecast");
const authRoutes = require("./routes/auth");

const app = express();
app.set("trust proxy", 1);
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

app.use("/api/auth", authRoutes);
// ...everything else stays exactly as it is

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/paypal/test", async (req, res) => {
  try {
    const token = await getAccessToken();
    res.json({ success: true, tokenReceived: Boolean(token) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.response?.data || err.message });
  }
});

app.use("/api/invoices", invoiceRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/forecast", forecastRoutes);
app.get("/privacy", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/dist/privacy.html"));
});
// Serve the built React app when it exists (production)
const dist = path.join(__dirname, "../frontend/dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) return next();
    res.sendFile(path.join(dist, "index.html"));
  });
}

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));
  })
  .catch((err) => console.error("MongoDB connection failed:", err.message));