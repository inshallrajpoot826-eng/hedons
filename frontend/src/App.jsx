import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import { ProtectedRoute, AdminRoute } from './components/RouteGuards';

import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Login from './pages/Login';
import Register from './pages/Register';
import { ForgotPassword, ResetPassword } from './pages/PasswordReset';
import Checkout from './pages/Checkout';
import Account from './pages/Account';
import OrderDetail from './pages/OrderDetail';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminProductForm from './pages/admin/AdminProductForm';
import AdminCategories from './pages/admin/AdminCategories';
import AdminInventory from './pages/admin/AdminInventory';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminSettings from './pages/admin/AdminSettings';
import AdminReviews from './pages/admin/AdminReviews';
import AdminReturns from './pages/admin/AdminReturns';

import About from './pages/About';
import Contact from './pages/Contact';
import PolicyPage from './pages/PolicyPage';
import FAQ from './pages/FAQ';
import SizeGuide from './pages/SizeGuide';
import Returns from './pages/Returns';

const StorefrontLayout = ({ children }) => {
  // Keying on pathname remounts <main>'s content on every navigation, which restarts
  // the .page-transition CSS animation (fade + slight lift) for a subtle route change.
  const location = useLocation();
  return (
    <>
      <Navbar />
      <main key={location.pathname} className="min-h-[60vh] page-transition">
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
};

function App() {
  return (
    <Routes>
      {/* Admin panel - separate layout, no storefront nav/footer */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="products/new" element={<AdminProductForm />} />
        <Route path="products/:id" element={<AdminProductForm />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="returns" element={<AdminReturns />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Storefront */}
      <Route path="/" element={<StorefrontLayout><Home /></StorefrontLayout>} />
      <Route path="/shop" element={<StorefrontLayout><Shop /></StorefrontLayout>} />
      <Route path="/product/:slug" element={<StorefrontLayout><ProductDetail /></StorefrontLayout>} />
      <Route path="/cart" element={<StorefrontLayout><Cart /></StorefrontLayout>} />
      <Route path="/wishlist" element={<StorefrontLayout><Wishlist /></StorefrontLayout>} />
      <Route path="/login" element={<StorefrontLayout><Login /></StorefrontLayout>} />
      <Route path="/register" element={<StorefrontLayout><Register /></StorefrontLayout>} />
      <Route path="/about" element={<StorefrontLayout><About /></StorefrontLayout>} />
      <Route path="/contact" element={<StorefrontLayout><Contact /></StorefrontLayout>} />
      <Route path="/faq" element={<StorefrontLayout><FAQ /></StorefrontLayout>} />
      <Route path="/size-guide" element={<StorefrontLayout><SizeGuide /></StorefrontLayout>} />
      <Route path="/shipping-policy" element={<StorefrontLayout><PolicyPage type="shipping" /></StorefrontLayout>} />
      <Route path="/return-policy" element={<StorefrontLayout><PolicyPage type="returns" /></StorefrontLayout>} />
      <Route path="/privacy-policy" element={<StorefrontLayout><PolicyPage type="privacy" /></StorefrontLayout>} />
      <Route path="/terms" element={<StorefrontLayout><PolicyPage type="terms" /></StorefrontLayout>} />
      <Route
        path="/account/returns"
        element={
          <StorefrontLayout>
            <ProtectedRoute>
              <Returns />
            </ProtectedRoute>
          </StorefrontLayout>
        }
      />
      <Route path="/forgot-password" element={<StorefrontLayout><ForgotPassword /></StorefrontLayout>} />
      <Route path="/reset-password/:token" element={<StorefrontLayout><ResetPassword /></StorefrontLayout>} />
      <Route
        path="/checkout"
        element={
          <StorefrontLayout>
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          </StorefrontLayout>
        }
      />
      <Route
        path="/account"
        element={
          <StorefrontLayout>
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          </StorefrontLayout>
        }
      />
      <Route
        path="/account/orders/:id"
        element={
          <StorefrontLayout>
            <ProtectedRoute>
              <OrderDetail />
            </ProtectedRoute>
          </StorefrontLayout>
        }
      />

      <Route
        path="*"
        element={
          <StorefrontLayout>
            <div className="container-hedons py-24 text-center">
              <p className="font-display text-4xl mb-4">404</p>
              <p className="text-stone">Page not found.</p>
            </div>
          </StorefrontLayout>
        }
      />
    </Routes>
  );
}

export default App;
