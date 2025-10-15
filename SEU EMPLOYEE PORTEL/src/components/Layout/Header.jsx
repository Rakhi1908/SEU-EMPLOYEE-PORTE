import React from 'react';
import { LogOut, Users, Building2 } from 'lucide-react';
import authService from '../../services/auth.js';

const Header = ({ onLogout }) => {
  const currentUser = authService.getCurrentUser();

  const handleLogout = async () => {
    await authService.logout();
    onLogout();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-gray-200/70 shadow-soft">
      <div className="container">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-brand-600 rounded-lg shadow-soft">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div className="leading-tight">
              <h1 className="text-xl font-extrabold tracking-tight text-gray-900">SEUnits</h1>
              <p className="text-xs text-gray-500">Employee Management System</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center space-x-2 px-2 py-1.5 rounded-lg bg-gray-100">
              <Users className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-700 truncate max-w-[10rem]">{currentUser?.name}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                currentUser?.role === 'admin' 
                  ? 'bg-purple-100 text-purple-800' 
                  : 'bg-blue-100 text-blue-800'
              }`}>
                {currentUser?.role}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="btn-secondary !py-2 !px-3 text-sm"
            >
              <LogOut className="h-4 w-4 mr-1" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
      <div className="h-1 bg-gradient-to-r from-brand-500 via-purple-500 to-brand-700" />
    </header>
  );
};

export default Header;