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

const allowedOrgins = ["http://localhost:5173" , "https://mern-auth-system-m5qtws6h9-gautammehtos-projects.vercel.app" , "https://mern-auth-system-puce.vercel.app"];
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

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
