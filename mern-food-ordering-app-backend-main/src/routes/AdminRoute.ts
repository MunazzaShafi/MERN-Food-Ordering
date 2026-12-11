import express from "express";
import { jwtCheck, jwtParse, requireRole } from "../middleware/auth";
import AdminController from "../controllers/AdminController";

const router = express.Router();

// Every route in this file needs a login AND the admin role
router.use(jwtCheck, jwtParse, requireRole("admin"));

router.get("/users", AdminController.getAllUsers);
router.patch("/users/:userId/role", AdminController.updateUserRole);
router.delete("/users/:userId", AdminController.deleteUser);
router.get("/restaurants", AdminController.getAllRestaurants);
router.delete("/restaurants/:restaurantId", AdminController.deleteRestaurant);
router.get("/orders", AdminController.getAllOrders);

export default router;