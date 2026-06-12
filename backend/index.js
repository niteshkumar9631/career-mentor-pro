const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "https://career-mentor-pro.vercel.app",
    process.env.CLIENT_URL
  ].filter(Boolean),
  credentials: true
}));
app.use(express.json());

// Routes - BAAD mein require karo
const authRoutes = require("./routes/authRoutes");
const careerRoutes = require("./routes/careerRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/ai", careerRoutes);

app.get("/", (req, res) => {
  res.send("✅ Career Mentor Pro Server Running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});