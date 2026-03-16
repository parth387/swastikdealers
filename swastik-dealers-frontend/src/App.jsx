import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useAppSelector, useAppDispatch } from "./store/hooks";
import { selectIsAuthenticated, selectIsFirstVisit, selectCheckingAuth, setVisited } from "./store/slices/authSlice";
import Sidebar from "./component/sidebar";
import Home from "./pages/Home";
import PropertiesList from "./pages/PropertiesList";
import PropertyDetail from "./pages/PropertyDetail";
import PaymentRequest from "./pages/PaymentRequest";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import TermsAndConditions from "./pages/TermsAndConditions";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import Profile from "./pages/Profile";
import PublicProfile from "./pages/PublicProfile";
import SwastikAI from "./components/SwastikAI";
import NotFound from "./pages/NotFound";
import Header from "./component/headers";
import ProtectedRoute from "./components/ProtectedRoute";

function AppContent() {
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const checkingAuth = useAppSelector(selectCheckingAuth);
  
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup' || location.pathname === '/forgot-password';
  
  // Show loading while checking auth
  if (checkingAuth) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <div>Loading...</div>
      </div>
    );
  }
  
  // SECURITY: Redirect to login if not authenticated and trying to access protected routes
  // Only allow access to login/signup pages when not authenticated
  if (!isAuthenticated && !isAuthPage) {
    return <Navigate to="/login" replace />;
  }
  
  // If authenticated and on auth pages, redirect to home
  if (isAuthenticated && isAuthPage) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      {!isAuthPage && <Header/>}
      {!isAuthPage && <Sidebar />}
      <div
        className={isAuthPage ? "app-main auth-page" : "app-main"}
        style={{
          marginLeft: isAuthPage ? "0" : "70px",
          marginTop: isAuthPage ? "0" : "80px",
          padding: isAuthPage ? "0" : "20px",
        }}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<PropertiesList />} />
          <Route path="/properties/:id" element={<PropertyDetail />} />
          <Route path="/properties/:id/payment-request" element={<PaymentRequest />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/terms" element={<TermsAndConditions />} />
          {/* Public Routes - Only accessible when NOT authenticated */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/profile/user/:userId" element={<ProtectedRoute><PublicProfile /></ProtectedRoute>} />
          <Route 
            path="/swastik-ai" 
            element={
              <ProtectedRoute>
                <SwastikAI />
              </ProtectedRoute>
            } 
          />
          {/* Dashboard route - protected */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          {/* 404 Not Found */}
          <Route path="/404" element={<NotFound />} />
          {/* Catch-all route for 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
