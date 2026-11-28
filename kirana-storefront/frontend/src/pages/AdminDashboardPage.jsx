import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import apiClient from '../services/apiClient';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/admin/dashboard');
      setDashboard(response);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-red-50 p-6">
        <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading Dashboard</h1>
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={fetchDashboard}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, <span className="font-semibold">{user?.name}</span>! (Role: {user?.role})
          </p>
        </div>

        {/* Metrics Grid */}
        {dashboard && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Orders Metric */}
            <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <div className="text-gray-500 text-sm font-semibold mb-2">ORDERS</div>
              <h3 className="text-3xl font-bold text-gray-900">
                {dashboard.orders?.total || 0}
              </h3>
              <p className="text-xs text-gray-500 mt-2">
                {dashboard.orders?.pending || 0} pending
              </p>
            </div>

            {/* Revenue Metric */}
            <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <div className="text-gray-500 text-sm font-semibold mb-2">REVENUE</div>
              <h3 className="text-3xl font-bold text-green-600">
                ₹{(dashboard.orders?.totalRevenue || 0).toLocaleString()}
              </h3>
              <p className="text-xs text-gray-500 mt-2">
                ₹{(dashboard.orders?.paidRevenue || 0).toLocaleString()} paid
              </p>
            </div>

            {/* Appointments Metric */}
            <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <div className="text-gray-500 text-sm font-semibold mb-2">APPOINTMENTS</div>
              <h3 className="text-3xl font-bold text-gray-900">
                {dashboard.appointments?.upcoming || 0}
              </h3>
              <p className="text-xs text-gray-500 mt-2">
                {dashboard.appointments?.confirmed || 0} confirmed
              </p>
            </div>

            {/* Reviews Metric */}
            <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
              <div className="text-gray-500 text-sm font-semibold mb-2">RATING</div>
              <h3 className="text-3xl font-bold text-yellow-500">
                {dashboard.reviews?.avgRating?.toFixed(1) || 'N/A'}★
              </h3>
              <p className="text-xs text-gray-500 mt-2">
                {dashboard.reviews?.total || 0} total reviews
              </p>
            </div>
          </div>
        )}

        {/* Tasks Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Pending Tasks</h2>
          {dashboard?.tasks && dashboard.tasks.length > 0 ? (
            <div className="space-y-3">
              {dashboard.tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded border-l-4 border-blue-500 hover:bg-gray-100 transition"
                >
                  <div>
                    <h3 className="font-semibold text-gray-900">{task.title}</h3>
                    <p className="text-sm text-gray-600">{task.description}</p>
                  </div>
                  <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition">
                    Handle
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No pending tasks</p>
          )}
        </div>

        {/* Security Notice */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">🔒 Security Notice:</span> This admin dashboard is only accessible to users with admin/owner roles. 
            All requests to admin endpoints are verified on the backend. Customers cannot access this page.
          </p>
        </div>
      </div>
    </div>
  );
}
