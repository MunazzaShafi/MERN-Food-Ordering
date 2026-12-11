import { Request, Response } from "express";
import User from "../models/user";
import Restaurant from "../models/restaurant";
import Order from "../models/order";

const getAllUsers = async (req: Request, res: Response) => {
  try {
    const role = req.query.role as string | undefined;
    const users = await User.find(role ? { role } : {}).sort({ _id: -1 });
    res.json(users);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to get users" });
  }
};

const updateUserRole = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!["customer", "owner", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }
    if (userId === req.userId) {
      return res.status(400).json({ message: "You cannot change your own role" });
    }

    const user = await User.findByIdAndUpdate(userId, { role }, { new: true });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to update role" });
  }
};

const deleteUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    if (userId === req.userId) {
      return res.status(400).json({ message: "You cannot delete yourself" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const restaurants = await Restaurant.find({ user: user._id });
    const restaurantIds = restaurants.map((r) => r._id);

    await Order.deleteMany({
      $or: [{ user: user._id }, { restaurant: { $in: restaurantIds } }],
    });
    await Restaurant.deleteMany({ user: user._id });
    await user.deleteOne();

    res.sendStatus(204);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to delete user" });
  }
};

const getAllRestaurants = async (req: Request, res: Response) => {
  try {
    const restaurants = await Restaurant.find()
      .populate("user", "email name")
      .sort({ lastUpdated: -1 });
    res.json(restaurants);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to get restaurants" });
  }
};

const deleteRestaurant = async (req: Request, res: Response) => {
  try {
    const { restaurantId } = req.params;
    await Order.deleteMany({ restaurant: restaurantId });
    const deleted = await Restaurant.findByIdAndDelete(restaurantId);
    if (!deleted) {
      return res.status(404).json({ message: "Restaurant not found" });
    }
    res.sendStatus(204);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to delete restaurant" });
  }
};

const getAllOrders = async (req: Request, res: Response) => {
  try {
    const orders = await Order.find()
      .populate("restaurant", "restaurantName")
      .populate("user", "email name")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to get orders" });
  }
};

export default {
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAllRestaurants,
  deleteRestaurant,
  getAllOrders,
};