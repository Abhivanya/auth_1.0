import express, { Request, Response } from "express";
import dotenv from "dotenv";
import connectDB from "./config/connectDB.js";
import cors from "cors";
import authRoute from "./routes/auth.route.js";
import { AuthRequest, protectedRoute } from "./middleware/auth.middleware.js";
import { User } from "./models/User.model.js";
import { sendResponse } from "./utils/response.util.js";

const app = express();

dotenv.config();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// routes
app.use("/api/auth", authRoute);
app.get("/", (req: Request, res: Response) => {
  res.send("Hello test");
});

app.get(
  "/api/profile",
  protectedRoute,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.userId;
      const user = await User.findOne({ _id: userId }).lean();
      if (!user) {
        sendResponse(res, 404, false, "User Does't Exixst");
      }
      sendResponse(res, 200, true, "User found succefully", user);
    } catch (error) {
      console.error(error);
      sendResponse(res, 200, false, "server error ");
    }
  }
);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(
        `Server is running on port ${PORT} \n http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

export default app;
