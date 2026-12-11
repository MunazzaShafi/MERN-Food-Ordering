import { useState } from "react";
import { useGetMyUser } from "@/api/MyUserApi";
import {
  useAdminActions,
  useAdminOrders,
  useAdminRestaurants,
  useAdminUsers,
} from "@/api/AdminApi";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatRs } from "@/lib/formatPrice";
import { Role } from "@/types";

type Tab = "users" | "restaurants" | "orders";

const ROLES: Role[] = ["customer", "owner", "admin"];

const AdminPage = () => {
  const [tab, setTab] = useState<Tab>("users");

  const { currentUser } = useGetMyUser();
  const { users } = useAdminUsers();
  const { restaurants } = useAdminRestaurants();
  const { orders } = useAdminOrders();
  const { changeRole, deleteUser, deleteRestaurant } = useAdminActions();

  const confirmThen = (message: string, action: () => void) => {
    if (window.confirm(message)) action();
  };

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "users", label: "Users", count: users?.length },
    { key: "restaurants", label: "Restaurants", count: restaurants?.length },
    { key: "orders", label: "Orders", count: orders?.length },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>

      <div className="flex gap-2">
        {tabs.map((t) => (
          <Button
            key={t.key}
            variant={tab === t.key ? "default" : "outline"}
            onClick={() => setTab(t.key)}
          >
            {t.label} {t.count !== undefined ? `(${t.count})` : ""}
          </Button>
        ))}
      </div>

      <div className="overflow-x-auto bg-white rounded-md border">
        {tab === "users" && (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">City</th>
                <th className="p-3">Role</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((u) => {
                const isMe = u._id === currentUser?._id;
                return (
                  <tr key={u._id} className="border-t">
                    <td className="p-3">{u.name || "-"}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">{u.city || "-"}</td>
                    <td className="p-3">
                      <select
                        className="border rounded p-1"
                        value={u.role || ""}
                        disabled={isMe}
                        onChange={(e) =>
                          changeRole({
                            userId: u._id,
                            role: e.target.value as Role,
                          })
                        }
                      >
                        {!u.role && <option value="">Not chosen</option>}
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      {isMe ? (
                        <Badge variant="outline">You</Badge>
                      ) : (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() =>
                            confirmThen(
                              `Delete ${u.email} and all their restaurant and order data?`,
                              () => deleteUser(u._id)
                            )
                          }
                        >
                          Delete
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {tab === "restaurants" && (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Restaurant</th>
                <th className="p-3">City</th>
                <th className="p-3">Owner</th>
                <th className="p-3">Menu items</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {restaurants?.map((r) => (
                <tr key={r._id} className="border-t">
                  <td className="p-3">{r.restaurantName}</td>
                  <td className="p-3">{r.city}</td>
                  <td className="p-3">{r.user?.email || "-"}</td>
                  <td className="p-3">{r.menuItems.length}</td>
                  <td className="p-3">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() =>
                        confirmThen(
                          `Delete ${r.restaurantName} and all its orders?`,
                          () => deleteRestaurant(r._id)
                        )
                      }
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "orders" && (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Restaurant</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Status</th>
                <th className="p-3">Total</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders?.map((o) => (
                <tr key={o._id} className="border-t">
                  <td className="p-3">{o.restaurant?.restaurantName || "-"}</td>
                  <td className="p-3">{o.user?.email || "-"}</td>
                  <td className="p-3">
                    <Badge variant="outline">{o.status}</Badge>
                  </td>
                  <td className="p-3">{formatRs(o.totalAmount)}</td>
                  <td className="p-3">
                    {new Date(o.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminPage;