import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGetMyUser, useSetMyRole } from "@/api/MyUserApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const homeFor = (role?: string) =>
  role === "admin" ? "/admin" : role === "owner" ? "/manage-restaurant" : "/";

const ChooseRolePage = () => {
  const navigate = useNavigate();
  const { currentUser, isLoading } = useGetMyUser();
  const { setRole, isLoading: saving } = useSetMyRole();

  // A user who already has a role never needs this page
  useEffect(() => {
    if (currentUser?.role) {
      navigate(homeFor(currentUser.role), { replace: true });
    }
  }, [currentUser, navigate]);

  const choose = async (role: "customer" | "owner") => {
    await setRole(role);
    navigate(homeFor(role), { replace: true });
  };

  if (isLoading) return null;

  return (
    <div className="max-w-3xl mx-auto py-10 flex flex-col gap-8">
      <h1 className="text-3xl font-bold text-center">
        Why are you using MernEats?
      </h1>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>I want to order food</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p>Search restaurants, place orders, and follow your delivery.</p>
            <Button disabled={saving} onClick={() => choose("customer")}>
              Continue as Customer
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>I own a restaurant</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p>Add your restaurant, manage its menu, and handle its orders.</p>
            <Button disabled={saving} onClick={() => choose("owner")}>
              Continue as Restaurant Owner
            </Button>
          </CardContent>
        </Card>
      </div>

      <p className="text-sm text-center text-gray-500">
        You can choose only once. Ask the administrator if you need to change it.
      </p>
    </div>
  );
};

export default ChooseRolePage;