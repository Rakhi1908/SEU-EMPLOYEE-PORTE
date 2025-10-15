import React, { useState, useEffect } from 'react';
import Header from './components/Layout/Header.jsx';
import LoginForm from './components/Login/LoginForm.jsx';
import AdminDashboard from './components/Dashboard/AdminDashboard.jsx';
import EmployeeDashboard from './components/Dashboard/EmployeeDashboard.jsx';
import authService from './services/auth.js';
import databaseService from './services/database.js';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize data and check authentication
    const initializeApp = async () => {
      // Load database data
      await new Promise(resolve => setTimeout(resolve, 100)); // Small delay to ensure data loads
      
      // Check if user is already logged in
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
      }
      
      setLoading(false);
    };

    initializeApp();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading SEUNITS...</p>
        </div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (!user) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen">
      <Header onLogout={handleLogout} />

      <main className="container py-6 sm:py-8">
        {user.role === 'admin' ? (
          <AdminDashboard />
        ) : (
          <EmployeeDashboard />
        )}
      </main>
    </div>
  );
}

export default App;