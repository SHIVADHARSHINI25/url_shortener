const express = require("express");
const shortid = require("shortid");
const Url = require("../models/Url");
const router = express.Router();

// Create short URL
router.post("/shorten", async (req, res) => {
  const { longUrl } = req.body;
  if (!longUrl) return res.status(400).json({ error: "URL required" });

  try {
    let shortCode = shortid.generate();
    let shortUrl = `${process.env.BASE_URL}/${shortCode}`;

    const newUrl = new Url({ longUrl, shortUrl });
    await newUrl.save();

    res.json(newUrl);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Redirect
router.get("/:code", async (req, res) => {
  try {
    const shortUrl = `${process.env.BASE_URL}/${req.params.code}`;
    const url = await Url.findOne({ shortUrl });

    if (url) {
      url.clicks++;
      await url.save();
      return res.redirect(url.longUrl);
    } else {
      return res.status(404).json({ error: "URL not found" });
    }
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Get all URLs (for dashboard)
router.get("/", async (req, res) => {
  const urls = await Url.find().sort({ createdAt: -1 });
  res.json(urls);
});

module.exports = router;
