import { Order } from "@/types";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import { useCancelMyOrder, useMarkOrderReceived } from "@/api/OrderApi";
import { formatRs } from "@/lib/formatPrice";

type Props = {
  order: Order;
};

const OrderStatusDetail = ({ order }: Props) => {
  const { cancelOrder, isLoading: cancelling } = useCancelMyOrder();
  const { markReceived, isLoading: confirming } = useMarkOrderReceived();

  const canCancel = order.status === "placed" || order.status === "paid";
  const canConfirm = order.status === "delivered";

  return (
    <div className="space-y-5">
      <div className="flex flex-col">
        <span className="font-bold">Delivering to:</span>
        <span>{order.deliveryDetails.name}</span>
        <span>
          {order.deliveryDetails.addressLine1}, {order.deliveryDetails.city}
        </span>
      </div>
      <div className="flex flex-col">
        <span className="font-bold">Your Order</span>
        <ul>
          {order.cartItems.map((item) => (
            <li key={item.menuItemId}>
              {item.name} x {item.quantity}
            </li>
          ))}
        </ul>
      </div>
      <Separator />
      <div className="flex flex-col">
        <span className="font-bold">Total</span>
        <span>{formatRs(order.totalAmount)}</span>
      </div>

      {canCancel && (
        <Button
          variant="destructive"
          disabled={cancelling}
          onClick={() => {
            if (window.confirm("Cancel this order?")) cancelOrder(order._id);
          }}
        >
          {cancelling ? "Cancelling..." : "Cancel order"}
        </Button>
      )}

      {canConfirm && (
        <Button disabled={confirming} onClick={() => markReceived(order._id)}>
          {confirming ? "Saving..." : "I received my order"}
        </Button>
      )}
    </div>
  );
};

export default OrderStatusDetail;