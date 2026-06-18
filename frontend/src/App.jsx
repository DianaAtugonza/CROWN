import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';

// Import Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import Products from './pages/Products';
import Procurements from './pages/Procurements';
import Inventory from './pages/Inventory';
import SalesCheckout from './pages/SalesCheckout';
import CashierBalancing from './pages/CashierBalancing';
import Reports from './pages/Reports';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-100">
        <div className="text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-brandIndigo border-t-transparent mx-auto"></div>
          <p className="mt-4 text-slate-400 font-medium tracking-wide">Loading Crown Stores system...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Layout>{children}</Layout>;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/categories"
              element={
                <ProtectedRoute allowedRoles={['BranchManager']}>
                  <Categories />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/products"
              element={
                <ProtectedRoute allowedRoles={['BranchManager']}>
                  <Products />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/procurements"
              element={
                <ProtectedRoute allowedRoles={['BranchManager', 'Director']}>
                  <Procurements />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/inventory"
              element={
                <ProtectedRoute allowedRoles={['BranchManager', 'Director']}>
                  <Inventory />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/sales"
              element={
                <ProtectedRoute allowedRoles={['SalesAgent']}>
                  <SalesCheckout />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/cashier-balancing"
              element={
                <ProtectedRoute allowedRoles={['SalesAgent', 'BranchManager']}>
                  <CashierBalancing />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/reports"
              element={
                <ProtectedRoute allowedRoles={['BranchManager', 'Director']}>
                  <Reports />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
