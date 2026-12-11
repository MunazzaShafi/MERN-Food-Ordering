import Order from "../models/order";

const RECEIVED_GRACE = 2 * 60 * 1000;      // customer sees "Order received" for 2 minutes
const ABANDONED_AFTER = 35 * 60 * 1000;    // 30 minutes of Stripe time + 5 minutes spare

export const hideReceivedOrders = async () => {
  try {
    // 1. Orders the customer confirmed as received
    await Order.updateMany(
      {
        status: "received",
        hiddenFromCustomer: { $ne: true },
        receivedAt: { $lte: new Date(Date.now() - RECEIVED_GRACE) },
      },
      { $set: { hiddenFromCustomer: true } }
    );

    // 2. Checkouts that were never paid
    await Order.updateMany(
      {
        status: "placed",
        hiddenFromCustomer: { $ne: true },
        createdAt: { $lte: new Date(Date.now() - ABANDONED_AFTER) },
      },
      { $set: { status: "cancelled", hiddenFromCustomer: true } }
    );
  } catch (error) {
    console.log("order cleanup error", error);
  }
};