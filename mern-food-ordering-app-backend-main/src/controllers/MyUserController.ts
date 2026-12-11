import { Request, Response } from "express";
import User from "../models/user";

const getCurrentUser = async (req: Request, res: Response) => {
  try {
    const currentUser = await User.findOne({ _id: req.userId });
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(currentUser);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

const createCurrentUser = async (req: Request, res: Response) => {
  try {
    const { auth0Id, email } = req.body;
    const existingUser = await User.findOne({ auth0Id });

    if (existingUser) {
      return res.status(200).send();
    }

    // Copy only the safe fields. Never copy a role from the browser.
    const newUser = new User({ auth0Id, email });
    await newUser.save();

    res.status(201).json(newUser.toObject());
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error creating user" });
  }
};

const updateCurrentUser = async (req: Request, res: Response) => {
  try {
    const { name, addressLine1, country, city } = req.body;
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.name = name;
    user.addressLine1 = addressLine1;
    user.city = city;
    user.country = country;

    await user.save();

    res.send(user);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error updating user" });
  }
};

const setMyRole = async (req: Request, res: Response) => {
  try {
    const { role } = req.body;

    // "admin" is deliberately NOT allowed here
    if (role !== "customer" && role !== "owner") {
      return res.status(400).json({ message: "Choose customer or owner" });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // The role can be chosen only once
    if (user.role) {
      return res.status(409).json({ message: "Role already chosen" });
    }

    user.role = role;
    await user.save();

    res.json(user);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error saving role" });
  }
};

export default {
  getCurrentUser,
  createCurrentUser,
  updateCurrentUser,
  setMyRole,
};
