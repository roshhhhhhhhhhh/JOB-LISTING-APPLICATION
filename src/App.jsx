import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import HomePage from "./pages/HomePage.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import BuyerDashboard from "./pages/BuyerDashboard.jsx";
import CartPage from "./pages/CartPage.jsx";
import BuyerProductDetails from "./pages/BuyerProductDetails.jsx";
import MyOrders from "./pages/MyOrders.jsx";
import SupplierDashboard from "./pages/SupplierDashboard.jsx";
import Unauthorized from "./pages/Unauthorized.jsx";

function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/login/:roleType" element={<Login />} />
        <Route path="/signup" element={<Navigate to="/" replace />} />
        <Route path="/signup/:roleType" element={<Signup />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route
          path="/products"
          element={
            <ProtectedRoute allowedRole="BUYER">
              <Navigate to="/dashboard/buyer" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/product/:productId"
          element={
            <ProtectedRoute allowedRole="BUYER">
              <BuyerProductDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute allowedRole="BUYER">
              <Navigate to="/dashboard/buyer/cart" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute allowedRole="BUYER">
              <Navigate to="/dashboard/buyer/orders" replace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/buyer"
          element={
            <ProtectedRoute allowedRole="BUYER">
              <BuyerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/buyer/products/:productId"
          element={
            <ProtectedRoute allowedRole="BUYER">
              <BuyerProductDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/buyer/cart"
          element={
            <ProtectedRoute allowedRole="BUYER">
              <CartPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/buyer/orders"
          element={
            <ProtectedRoute allowedRole="BUYER">
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/supplier"
          element={
            <ProtectedRoute allowedRole="SUPPLIER">
              <SupplierDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
