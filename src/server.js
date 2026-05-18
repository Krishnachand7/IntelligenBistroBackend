require("dotenv").config();
const express = require("express");
const cors = require("cors");
const menuData = require("../data/menu");
const chatRouter = require("./routes/chat");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Menu endpoint
app.get("/api/menu", (req, res) => {
  res.json({ success: true, menu: menuData });
});

// Menu by category
app.get("/api/menu/categories", (req, res) => {
  const categories = [...new Set(menuData.map((item) => item.category))];
  res.json({ success: true, categories });
});

// Chat / AI ordering endpoint
app.use("/api/chat", chatRouter);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🍽️  Intelligent Bistro API running on http://localhost:${PORT}`);
});
