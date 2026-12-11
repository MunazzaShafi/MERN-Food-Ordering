
import { Order, Restaurant, Role, User } from "@/types";
import { useAuth0 } from "@auth0/auth0-react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "react-query";
import { toast } from "sonner";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Types
export type AdminRestaurant = Omit<Restaurant, "user"> & {
  user?: {
    email: string;
    name?: string;
  } | null;
};

export type AdminOrder = Omit<Order, "restaurant" | "user"> & {
  restaurant?: {
    restaurantName: string;
  } | null;
  user?: {
    email: string;
    name?: string;
  } | null;
};

// Reusable API helper
const useAdminFetch = () => {
  const { getAccessTokenSilently } = useAuth0();

  const adminFetch = async (
    path: string,
    options: {
      method?: string;
      body?: string;
    } = {}
  ) => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(
      `${API_BASE_URL}/api/admin${path}`,
      {
        method: options.method || "GET",
        body: options.body,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);

      throw new Error(
        errorBody?.message || "Request failed"
      );
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  };

  return adminFetch;
};

// Fetch all admin users
export const useAdminUsers = () => {
  const adminFetch = useAdminFetch();

  const { data: users, isLoading } = useQuery<User[]>(
    "adminUsers",
    () => adminFetch("/users")
  );

  return { users, isLoading };
};

// Fetch all restaurants
export const useAdminRestaurants = () => {
  const adminFetch = useAdminFetch();

  const { data: restaurants, isLoading } =
    useQuery<AdminRestaurant[]>(
      "adminRestaurants",
      () => adminFetch("/restaurants")
    );

  return { restaurants, isLoading };
};

// Fetch all orders
export const useAdminOrders = () => {
  const adminFetch = useAdminFetch();

  const { data: orders, isLoading } =
    useQuery<AdminOrder[]>(
      "adminOrders",
      () => adminFetch("/orders")
    );

  return { orders, isLoading };
};

// Admin actions
export const useAdminActions = () => {
  const adminFetch = useAdminFetch();
  const queryClient = useQueryClient();

  // Reusable mutation options
  const makeOptions = (
    message: string,
    keys: string[]
  ) => ({
    onSuccess: () => {
      toast.success(message);

      keys.forEach((key) => {
        queryClient.invalidateQueries(key);
      });
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // Change user role
  const { mutate: changeRole } = useMutation(
    ({ userId, role }: { userId: string; role: Role }) =>
      adminFetch(`/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      }),
    makeOptions("Role updated", ["adminUsers"])
  );

  // Delete user
  const { mutate: deleteUser } = useMutation(
    (userId: string) =>
      adminFetch(`/users/${userId}`, {
        method: "DELETE",
      }),
    makeOptions("User deleted", [
      "adminUsers",
      "adminRestaurants",
      "adminOrders",
    ])
  );

  // Delete restaurant
  const { mutate: deleteRestaurant } = useMutation(
    (restaurantId: string) =>
      adminFetch(`/restaurants/${restaurantId}`, {
        method: "DELETE",
      }),
    makeOptions("Restaurant deleted", [
      "adminRestaurants",
      "adminOrders",
    ])
  );

  return {
    changeRole,
    deleteUser,
    deleteRestaurant,
  };
};
