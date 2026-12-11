import { Link } from "react-router-dom";
import { useGetMyUser } from "@/api/MyUserApi";

const OrderStatusLink = () => {
  const { currentUser } = useGetMyUser();

  if (currentUser?.role !== "customer") return null;

  return (
    <Link to="/order-status" className="font-bold hover:text-orange-500">
      Order Status
    </Link>
  );
};

export default OrderStatusLink;