import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './ThemeContext';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import CashierDashboard from './components/CashierDashboard';
import OrdersPage from './components/OrdersPage';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [isOrdersPage, setIsOrdersPage] = useState(false);

  useEffect(() => {
    // Check if we are on the orders page via URL param
    const params = new URLSearchParams(window.location.search);
    if (params.get('t') || window.location.pathname === '/pedidos') {
      setIsOrdersPage(true);
    }

    const savedUser = localStorage.getItem('pos-user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData: any) => {
    setUser(userData);
    localStorage.setItem('pos-user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('pos-user');
  };

  if (isOrdersPage) {
    return <OrdersPage />;
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <ThemeProvider>
      {user.role === 'admin' ? (
        <AdminDashboard onLogout={handleLogout} />
      ) : (
        <CashierDashboard user={user} onLogout={handleLogout} />
      )}
    </ThemeProvider>
  );
}
