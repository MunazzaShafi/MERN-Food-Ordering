
import express, { Request, Response } from "express";
import cors from "cors";
import "dotenv/config";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

import myUserRoute from "./routes/MyUserRoute";
import myRestaurantRoute from "./routes/MyRestaurantRoute";
import restaurantRoute from "./routes/RestaurantRoute";
import orderRoute from "./routes/OrderRoute";
import adminRoute from "./routes/AdminRoute";

import { hideReceivedOrders } from "./jobs/hideReceivedOrders";

mongoose
  .connect(process.env.MONGODB_CONNECTION_STRING as string)
  .then(() => console.log("Connected to database!"))
  .catch((error) => console.log("Database connection failed:", error));

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const app = express();

app.use(cors());

// Stripe webhook needs raw body
app.use("/api/order/checkout/webhook", express.raw({ type: "*/*" }));

// Parse JSON before mounting API routes
app.use(express.json());

setInterval(hideReceivedOrders, 60 * 1000);

app.get("/health", async (req: Request, res: Response) => {
  res.send({ message: "health OK!" });
});

// API routes
app.use("/api/my/user", myUserRoute);
app.use("/api/my/restaurant", myRestaurantRoute);
app.use("/api/restaurant", restaurantRoute);
app.use("/api/order", orderRoute);
app.use("/api/admin", adminRoute);

app.listen(7000, () => {
  console.log("server started on localhost:7000");
});
