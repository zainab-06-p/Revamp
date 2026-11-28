import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

/**
 * AdminRoute - Only allows users with admin or owner role
 * Customers trying to access admin pages will be redirected to home
 */
export function AdminRoute({ children }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Not logged in - redirect to login
  if (!isAuthenticated || !user) {
    return navigate('/login');
  }

  // Check if user is admin or owner
  if (user.role === 'admin' || user.role === 'owner') {
    return children; // User is authorized, show admin page
  }

  // Non-admin trying to access admin page
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-red-50">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center">
        <h1 className="text-3xl font-bold text-red-600 mb-4">❌ Access Denied</h1>
        <p className="text-gray-700 mb-6">
          You don't have permission to access this page.
        </p>
        <p className="text-gray-500 text-sm mb-6">
          Your role: <span className="font-semibold capitalize">{user.role}</span>
        </p>
        <button
          onClick={() => navigate('/')}
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition"
        >
          Go Back Home
        </button>
      </div>
    </div>
  );
}

/**
 * CustomerRoute - Only allows users with customer role
 */
export function CustomerRoute({ children }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return navigate('/login');
  }

  if (user.role === 'customer') {
    return children;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-red-50">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center">
        <h1 className="text-3xl font-bold text-red-600 mb-4">❌ Access Denied</h1>
        <p className="text-gray-700 mb-6">
          This page is for customers only.
        </p>
        <p className="text-gray-500 text-sm mb-6">
          Your role: <span className="font-semibold capitalize">{user.role}</span>
        </p>
        <button
          onClick={() => navigate('/')}
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition"
        >
          Go Back Home
        </button>
      </div>
    </div>
  );
}

/**
 * StaffRoute - Allows admin, owner, and staff
 */
export function StaffRoute({ children }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return navigate('/login');
  }

  const validRoles = ['admin', 'owner', 'staff'];
  if (validRoles.includes(user.role)) {
    return children;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-red-50">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center">
        <h1 className="text-3xl font-bold text-red-600 mb-4">❌ Access Denied</h1>
        <p className="text-gray-700 mb-6">
          This page is for staff only.
        </p>
        <button
          onClick={() => navigate('/')}
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition"
        >
          Go Back Home
        </button>
      </div>
    </div>
  );
}
