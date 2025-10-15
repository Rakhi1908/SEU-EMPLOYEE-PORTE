import React, { useState } from 'react';
import { Clock, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../../services/api.js';
import authService from '../../services/auth.js';

const AttendanceButton = ({ onAttendanceMarked }) => {
  const [isMarking, setIsMarking] = useState(false);
  const [message, setMessage] = useState('');
  const [checkoutMessage, setCheckoutMessage] = useState('');

  const handleMarkAttendance = async () => {
    setIsMarking(true);
    setMessage('');

    try {
      const currentUser = authService.getCurrentUser();
      const employeeId = currentUser?.employeeId || currentUser?.id;
      await api.markAttendance({ employeeId, status: 'Present' });
      setMessage('Attendance marked successfully!');
      onAttendanceMarked();
    } catch (error) {
      setMessage(error?.message || 'Failed to mark attendance. Please try again.');
    } finally {
      setIsMarking(false);
    }
  };

  const getTodayRecord = () => {
    // Client-side record no longer maintained; rely on dashboard reloads from backend summaries elsewhere.
    return null;
  };

  const canCheckoutNow = () => {
    const now = new Date();
    const todayRec = getTodayRecord();
    if (!todayRec) return { allowed: false, reason: 'No check-in found for today' };
    if (todayRec.checkOutTime) return { allowed: false, reason: 'Already checked out' };
    const currentTime = now.toTimeString().split(' ')[0];
    const nowTime = new Date(`1970-01-01T${currentTime}`);
    const closingTime = new Date('1970-01-01T19:00:00');
    if (nowTime < closingTime) return { allowed: false, reason: 'Available after 7:00 PM' };
    return { allowed: true };
  };

  const handleCheckout = () => {
    // Checkout not implemented on backend; keep disabled UX path.
    setCheckoutMessage('Checkout will be available in a future update');
  };

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString();
  };

  return (
    <div className="space-y-4">
      {/* Current Time Display */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <Clock className="h-8 w-8 text-blue-500" />
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{getCurrentTime()}</p>
            <p className="text-sm text-gray-500">{new Date().toDateString()}</p>
          </div>
        </div>

        {/* Mark Attendance Button */}
        <button
          onClick={handleMarkAttendance}
          disabled={isMarking}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-medium"
        >
          {isMarking ? 'Marking Attendance...' : 'Mark Attendance'}
        </button>

        {/* Mark Check-out Button */}
        <div className="mt-3">
          <button
            onClick={handleCheckout}
            disabled={!canCheckoutNow().allowed}
            className="w-full bg-gray-800 text-white py-3 px-6 rounded-lg hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-medium"
          >
            Mark Check-out (after 7:00 PM)
          </button>
          {/* Checkout helper text */}
          {!canCheckoutNow().allowed && (
            <p className="mt-2 text-xs text-gray-500 text-center">{canCheckoutNow().reason}</p>
          )}
        </div>

        {/* Message Display */}
        {message && (
          <div className={`mt-4 p-3 rounded-lg flex items-center space-x-2 ${
            message.includes('error') || message.includes('Failed') 
              ? 'bg-red-50 text-red-700 border border-red-200' 
              : message.includes('already') 
              ? 'bg-orange-50 text-orange-700 border border-orange-200'
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}>
            {message.includes('error') || message.includes('Failed') ? (
              <AlertCircle className="h-4 w-4" />
            ) : (
              <CheckCircle className="h-4 w-4" />
            )}
            <span className="text-sm">{message}</span>
          </div>
        )}

        {/* Checkout Message Display */}
        {checkoutMessage && (
          <div className={`mt-2 p-3 rounded-lg flex items-center space-x-2 ${
            checkoutMessage.includes('error') || checkoutMessage.includes('No check-in') || checkoutMessage.includes('Available')
              ? 'bg-orange-50 text-orange-700 border border-orange-200'
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}>
            {checkoutMessage.includes('error') || checkoutMessage.includes('No check-in') || checkoutMessage.includes('Available') ? (
              <AlertCircle className="h-4 w-4" />
            ) : (
              <CheckCircle className="h-4 w-4" />
            )}
            <span className="text-sm">{checkoutMessage}</span>
          </div>
        )}

        {/* Attendance Guidelines */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Attendance Guidelines:</h4>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• Check-in between 10:00 AM - 10:30 AM: Present</li>
            <li>• Check-in after 10:30 AM: Late</li>
            <li>• Check-out available after 7:00 PM</li>
            <li>• If no check-in recorded by 7:00 PM: Auto-marked Absent</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AttendanceButton;