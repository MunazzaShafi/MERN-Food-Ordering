import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./layouts/layout";
import HomePage from "./pages/HomePage";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import UserProfilePage from "./pages/UserProfilePage";
import ProtectedRoute from "./auth/ProtectedRoute";
import ManageRestaurantPage from "./pages/ManageRestaurantPage";
import SearchPage from "./pages/SearchPage";
import DetailPage from "./pages/DetailPage";
import OrderStatusPage from "./pages/OrderStatusPage";
import ChooseRolePage from "./pages/ChooseRolePage";
import AdminPage from "./pages/AdminPage";
import RoleRoute from "./auth/RoleRoute";

const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Layout showHero>
            <HomePage />
          </Layout>
        }
      />
      <Route path="/auth-callback" element={<AuthCallbackPage />} />
      <Route
        path="/search/:city"
        element={
          <Layout showHero={false}>
            <SearchPage />
          </Layout>
        }
      />
      <Route
        path="/detail/:restaurantId"
        element={
          <Layout showHero={false}>
            <DetailPage />
          </Layout>
        }
      />
      <Route element={<ProtectedRoute />}>
        <Route
          path="/order-status"
          element={
            <Layout>
              <OrderStatusPage />
            </Layout>
          }
        />
        <Route
          path="/user-profile"
          element={
            <Layout>
              <UserProfilePage />
            </Layout>
          }
        />
        <Route
          path="/manage-restaurant"
          element={
            <Layout>
              <ManageRestaurantPage />
            </Layout>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
      <Route element={<ProtectedRoute />}>
  <Route path="/choose-role" element={<Layout><ChooseRolePage /></Layout>} />

  <Route element={<RoleRoute allowed={["customer"]} />}>
    <Route path="/order-status" element={<Layout><OrderStatusPage /></Layout>} />
  </Route>

  <Route element={<RoleRoute allowed={["owner"]} />}>
    <Route path="/manage-restaurant" element={<Layout><ManageRestaurantPage /></Layout>} />
  </Route>

  <Route element={<RoleRoute allowed={["admin"]} />}>
    <Route path="/admin" element={<Layout><AdminPage /></Layout>} />
  </Route>

  <Route element={<RoleRoute allowed={["customer", "owner", "admin"]} />}>
    <Route path="/user-profile" element={<Layout><UserProfilePage /></Layout>} />
  </Route>
</Route>
    </Routes>
  );
};

export default AppRoutes;
