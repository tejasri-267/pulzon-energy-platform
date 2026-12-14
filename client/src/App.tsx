import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';

// Customer Pages
import { HomePage } from './pages/customer/HomePage';
import { CatalogPage } from './pages/customer/CatalogPage';
import { ProductDetailPage } from './pages/customer/ProductDetailPage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { OrderConfirmationPage } from './pages/customer/OrderConfirmationPage';
import { CustomerPortalPage } from './pages/customer/CustomerPortalPage';

// Admin Pages
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminInventory } from './pages/admin/AdminInventory';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminDistributors } from './pages/admin/AdminDistributors';
import { AdminAnalytics } from './pages/admin/AdminAnalytics';
import { AdminCloudHealth } from './pages/admin/AdminCloudHealth';
import {
  AdminFlavours,
  AdminPerformance,
  AdminReports,
  AdminFeedback,
  AdminSettings
} from './pages/admin/AdminModules';

const CustomerLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Customer Storefront Routes */}
            <Route
              path="/"
              element={
                <CustomerLayout>
                  <HomePage />
                </CustomerLayout>
              }
            />
            <Route
              path="/catalog"
              element={
                <CustomerLayout>
                  <CatalogPage />
                </CustomerLayout>
              }
            />
            <Route
              path="/product/:slug"
              element={
                <CustomerLayout>
                  <ProductDetailPage />
                </CustomerLayout>
              }
            />
            <Route
              path="/checkout"
              element={
                <CustomerLayout>
                  <CheckoutPage />
                </CustomerLayout>
              }
            />
            <Route
              path="/order-confirmation/:orderNumber"
              element={
                <CustomerLayout>
                  <OrderConfirmationPage />
                </CustomerLayout>
              }
            />
            <Route
              path="/portal"
              element={
                <CustomerLayout>
                  <CustomerPortalPage />
                </CustomerLayout>
              }
            />

            {/* Enterprise Admin BI Dashboard Routes (13 Modules) */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminOverview />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="flavours" element={<AdminFlavours />} />
              <Route path="inventory" element={<AdminInventory />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="distributors" element={<AdminDistributors />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="performance" element={<AdminPerformance />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="feedback" element={<AdminFeedback />} />
              <Route path="health" element={<AdminCloudHealth />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
