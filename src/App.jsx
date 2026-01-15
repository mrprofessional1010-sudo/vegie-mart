import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';

import Home from './pages/Home';
import Search from './pages/Search';
import Cart from './pages/Cart';
import Profile from './pages/Profile';
import ProductDetails from './pages/ProductDetails';
import Auth from './pages/Auth';
import BottomNav from './components/BottomNav';
import SplashScreen from './components/SplashScreen';
import OrderSuccess from './pages/OrderSuccess';

const Layout = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  // If not authenticated, we don't show the layout (nav bar etc)
  // But the ProtectedRoute will handle the redirect.
  // We only show Nav if authenticated.
  const hideNav = location.pathname.startsWith('/product/') || !isAuthenticated;

  return (
    <>
      <div className={`app-content ${!isAuthenticated ? 'full-height' : ''}`}>
        {children}
      </div>
      {!hideNav && <BottomNav />}
    </>
  );
};

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null; // Or a spinner
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  return children;
};

// Inner App to use useAuth hook
const AppContent = () => {
  const [isLoading, setIsLoading] = React.useState(true);
  const { isAuthenticated } = useAuth();

  if (isLoading) {
    return <SplashScreen onFinish={() => setIsLoading(false)} />;
  }

  return (
    <Router>
      <Layout>
        <Routes>
          {/* Public Route */}
          <Route path="/auth" element={!isAuthenticated ? <Auth /> : <Navigate to="/" replace />} />

          {/* Protected Routes */}
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute><Search /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/order-success" element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/product/:id" element={<ProtectedRoute><ProductDetails /></ProtectedRoute>} />
        </Routes>
      </Layout>
    </Router>
  );
};

import { ProductProvider } from './context/ProductContext';
// ... existing imports ...

// ... (keep all code until App function) ...

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <ProductProvider>
          <CartProvider>
            <AppContent />
          </CartProvider>
        </ProductProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
