import express from "express";
import cors from "cors";
import "dotenv/config";
import cookieParser from "cookie-parser";
import connectDB from "./config/mongodb.js";
import authRouter from "./routes/authRoutes.js";
import userRouter from "./routes/userRoutes.js";

const app = express();
const port = process.env.PORT || 8000;
connectDB();

const allowedOrgins = ["http://localhost:5173", "https://mern-auth-system-puce.vercel.app/"];
//Middleware
app.use(cors({ origin: allowedOrgins, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// API Endpionts
app.get("/", (req, res) => {
  res.send("Server is working");
});

// API Endpionts
app.use("/api/auth", authRouter);
// USER API Endpionts
app.use("/api/user", userRouter);

// Randomized monitoring scheduler
const MIN_INTERVAL = 5 * 60 * 1000;
const MAX_INTERVAL = 15 * 60 * 1000;

function getRandomInterval() {
  return Math.floor(
    Math.random() * (MAX_INTERVAL - MIN_INTERVAL + 1) + MIN_INTERVAL,
  );
}

function scheduleHealthCheck() {
  const interval = getRandomInterval();

  console.log(
    `Next health monitoring interval: ${(interval / 60000).toFixed(2)} minutes`,
  );

  setTimeout(async () => {
    try {
      console.log("Health monitoring:", new Date().toISOString());
    } catch (error) {
      console.error("Health monitoring error:", error.message);
    }

    scheduleHealthCheck();
  }, interval);
}

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
  scheduleHealthCheck();
});
