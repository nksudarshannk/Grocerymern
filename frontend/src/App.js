// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Layout
import Navbar    from './components/common/Navbar';
import Footer    from './components/common/Footer';
import Spinner   from './components/common/Spinner';

// Pages — User
import HomePage       from './pages/HomePage';
import ProductsPage   from './pages/ProductsPage';
import ProductDetail  from './pages/ProductDetailPage';
import CartPage       from './pages/CartPage';
import CheckoutPage   from './pages/CheckoutPage';
import OrdersPage     from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import ProfilePage    from './pages/ProfilePage';
import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';
import NotFoundPage   from './pages/NotFoundPage';

// Pages — Admin
import AdminDashboard   from './pages/admin/AdminDashboard';
import AdminProducts    from './pages/admin/AdminProducts';
import AdminOrders      from './pages/admin/AdminOrders';
import AdminOrderDetail from './pages/admin/AdminOrderDetail';
import AdminUsers       from './pages/admin/AdminUsers';
import AdminProductForm from './pages/admin/AdminProductForm';

// ─── Route Guards ──────────────────────────────────────────────────────────────

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Spinner fullPage />;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return <Spinner fullPage />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
};

const GuestRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Spinner fullPage />;
  return !isAuthenticated ? children : <Navigate to="/" replace />;
};

// ─── App Shell ─────────────────────────────────────────────────────────────────

const AppShell = () => {
  const { loading } = useAuth();
  if (loading) return <Spinner fullPage />;

  return (
    <div className="page-wrapper">
      <Navbar />
      <main>
        <Routes>
          {/* Public */}
          <Route path="/"             element={<HomePage />} />
          <Route path="/products"     element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetail />} />

          {/* Guest only */}
          <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

          {/* Authenticated */}
          <Route path="/cart"             element={<PrivateRoute><CartPage /></PrivateRoute>} />
          <Route path="/checkout"         element={<PrivateRoute><CheckoutPage /></PrivateRoute>} />
          <Route path="/orders"           element={<PrivateRoute><OrdersPage /></PrivateRoute>} />
          <Route path="/orders/:id"       element={<PrivateRoute><OrderDetailPage /></PrivateRoute>} />
          <Route path="/profile"          element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

          {/* Admin */}
          <Route path="/admin"                       element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/products"              element={<AdminRoute><AdminProducts /></AdminRoute>} />
          <Route path="/admin/products/new"          element={<AdminRoute><AdminProductForm /></AdminRoute>} />
          <Route path="/admin/products/:id/edit"     element={<AdminRoute><AdminProductForm /></AdminRoute>} />
          <Route path="/admin/orders"                element={<AdminRoute><AdminOrders /></AdminRoute>} />
          <Route path="/admin/orders/:id"            element={<AdminRoute><AdminOrderDetail /></AdminRoute>} />
          <Route path="/admin/users"                 element={<AdminRoute><AdminUsers /></AdminRoute>} />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <AppShell />
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnFocusLoss={false}
            draggable
            pauseOnHover
          />
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
