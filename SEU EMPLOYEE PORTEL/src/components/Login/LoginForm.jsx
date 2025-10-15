import React, { useState } from 'react';
import { Mail, Lock, Building2, AlertCircle } from 'lucide-react';
import authService from '../../services/auth.js';

const LoginForm = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await authService.login(formData.email, formData.password);
      
      if (result.error) {
        setError(result.error);
      } else {
        onLogin(result.user);
      }
    } catch (err) {
      setError(err?.message || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-brand-100 blur-3xl opacity-70"></div>
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-purple-100 blur-3xl opacity-70"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-cyan-50" />
      </div>

      <div className="max-w-md w-full px-4 sm:px-6">
        <div className="card p-6 sm:p-8 space-y-6">
          <div className="text-center">
            <div className="mx-auto h-16 w-16 bg-brand-600 rounded-xl flex items-center justify-center shadow-soft">
              <Building2 className="h-8 w-8 text-white" />
            </div>
            <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-gray-900">Welcome to SEUnits</h2>
            <p className="mt-2 text-sm text-gray-600">Employee Management System</p>
            <p className="mt-1 text-xs text-gray-500">Sudarshana Entrepreneurs Pvt Ltd</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="flex items-center space-x-2 p-4 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="h-5 w-5 text-red-500" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email ?? ''}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
                    placeholder="Enter your @seunits.com email"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password 
                </label> 
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={formData.password ?? ''}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
                    placeholder="Enter your password"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full btn-primary !py-3 !text-sm"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            {/* Footer */}
            <div className="text-center text-xs text-gray-500">
              © {new Date().getFullYear()} SEUnits. All rights reserved.
            </div>
          </form> 
        </div>    
      </div>
    </div>
  );
};
 
export default LoginForm;