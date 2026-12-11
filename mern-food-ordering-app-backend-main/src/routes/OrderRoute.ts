import express from "express";
import { jwtCheck, jwtParse, requireRole } from "../middleware/auth";
import OrderController from "../controllers/OrderController";

const router = express.Router();

router.get("/", jwtCheck, jwtParse, requireRole("customer"), OrderController.getMyOrders);

router.post(
  "/checkout/create-checkout-session",
  jwtCheck,
  jwtParse,
  requireRole("customer"),
  OrderController.createCheckoutSession
);

router.patch("/:orderId/cancel", jwtCheck, jwtParse, requireRole("customer"), OrderController.cancelMyOrder);

router.patch("/:orderId/received", jwtCheck, jwtParse, requireRole("customer"), OrderController.markOrderReceived);

router.post("/checkout/webhook", OrderController.stripeWebhookHandler);

export default router;