import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider, useStore } from './store/StoreContext';
import { ToastContainer } from './components/ui/ToastContainer';
import { LoginPage } from './pages/auth/LoginPage';
import { CustomerAuthPage } from './pages/auth/CustomerAuthPage';
import { ManagerLayout } from './components/layout/ManagerLayout';
import { StoreLayout } from './components/layout/StoreLayout';
import { DashboardPage } from './pages/manager/DashboardPage';
import { ProductsPage } from './pages/manager/ProductsPage';
import { CategoriesPage } from './pages/manager/CategoriesPage';
import { InventoryPage } from './pages/manager/InventoryPage';
import { SuppliersPage } from './pages/manager/SuppliersPage';
import { OrdersPage, OrderDetailPage } from './pages/manager/OrdersPage';
import { CustomersPage, CustomerDetailPage } from './pages/manager/CustomersPage';
import { PromotionsPage } from './pages/manager/PromotionsPage';
import { ReportsPage } from './pages/manager/ReportsPage';
import { OlapCubePage } from './pages/manager/OlapCubePage';
import { BiWarehousePage } from './pages/manager/BiWarehousePage';
import { SettingsPage } from './pages/manager/SettingsPage';
import { StoreHomePage } from './pages/store/StoreHomePage';
import { ShopPage } from './pages/store/ShopPage';
import { ProductDetailPage } from './pages/store/ProductDetailPage';
import { CartPage, CheckoutPage, OrderConfirmationPage } from './pages/store/CartCheckoutPages';
import { MyOrdersPage, MyOrderDetailPage, CustomerProfilePage } from './pages/store/MyOrdersProfilePages';

function ManagerProtectedRoute({ children }: { children: React.ReactNode }) {
  const { state } = useStore();
  if (!state.session.isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
}

function CustomerProtectedRoute({ children }: { children: React.ReactNode }) {
  const { state } = useStore();
  if (!state.session.customerAuth?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Storefront & Customer System */}
      <Route element={<StoreLayout />}>
        <Route path="/" element={<StoreHomePage />} />
        <Route path="/store" element={<StoreHomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/shop/:categoryId" element={<ShopPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route
          path="/checkout"
          element={
            <CustomerProtectedRoute>
              <CheckoutPage />
            </CustomerProtectedRoute>
          }
        />
        <Route
          path="/order-confirmation/:id"
          element={
            <CustomerProtectedRoute>
              <OrderConfirmationPage />
            </CustomerProtectedRoute>
          }
        />
        <Route
          path="/my-orders"
          element={
            <CustomerProtectedRoute>
              <MyOrdersPage />
            </CustomerProtectedRoute>
          }
        />
        <Route
          path="/my-orders/:id"
          element={
            <CustomerProtectedRoute>
              <MyOrderDetailPage />
            </CustomerProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <CustomerProtectedRoute>
              <CustomerProfilePage />
            </CustomerProtectedRoute>
          }
        />
      </Route>

      {/* Fixed-Viewport Customer Login & Sign Up */}
      <Route path="/login" element={<CustomerAuthPage mode="login" />} />
      <Route path="/signup" element={<CustomerAuthPage mode="signup" />} />

      {/* Separate Admin Login (Fixed Viewport, No Customer Links) */}
      <Route path="/admin/login" element={<LoginPage mode="admin" />} />

      {/* Protected Manager / Admin System */}
      <Route
        path="/manager"
        element={
          <ManagerProtectedRoute>
            <ManagerLayout />
          </ManagerProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="suppliers" element={<SuppliersPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="customers/:id" element={<CustomerDetailPage />} />
        <Route path="promotions" element={<PromotionsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="olap" element={<OlapCubePage />} />
        <Route path="bi-warehouse" element={<BiWarehousePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </StoreProvider>
  );
}
