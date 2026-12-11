import express from "express";
import multer from "multer";
import MyRestaurantController from "../controllers/MyRestaurantController";
import { jwtCheck, jwtParse, requireRole } from "../middleware/auth";
import { validateMyRestaurantRequest } from "../middleware/validation";

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, //5mb
});

router.get("/order", jwtCheck, jwtParse, requireRole("owner"), MyRestaurantController.getMyRestaurantOrders);

router.patch("/order/:orderId/status", jwtCheck, jwtParse, requireRole("owner"), MyRestaurantController.updateOrderStatus);

router.get("/", jwtCheck, jwtParse, requireRole("owner"), MyRestaurantController.getMyRestaurant);

router.post(
  "/",
  upload.single("imageFile"),
  validateMyRestaurantRequest,
  jwtCheck,
  jwtParse,
  requireRole("owner"),
  MyRestaurantController.createMyRestaurant
);

router.put(
  "/",
  upload.single("imageFile"),
  validateMyRestaurantRequest,
  jwtCheck,
  jwtParse,
  requireRole("owner"),
  MyRestaurantController.updateMyRestaurant
);

export default router;