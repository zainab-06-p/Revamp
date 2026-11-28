import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import appointmentService from '../services/appointmentService.js';

// ============================================================================
// APPOINTMENT BOOKING PAGE
// ============================================================================

export const AppointmentBookingPage = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [serviceType, setServiceType] = useState('consultation');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { shopSlug } = useAuth();

  const serviceTypes = [
    'consultation',
    'haircut',
    'facial',
    'massage',
    'checkup',
    'dental'
  ];

  useEffect(() => {
    loadSlots();
  }, [date, serviceType, shopSlug]);

  const loadSlots = async () => {
    if (!shopSlug) return;

    setIsLoading(true);
    try {
      const result = await appointmentService.getAvailableSlots(
        shopSlug,
        date,
        serviceType
      );
      if (result.success) {
        setSlots(result.slots);
        setError('');
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!selectedSlot) {
      setError('Please select a time slot');
      return;
    }

    setIsLoading(true);
    try {
      const result = await appointmentService.bookAppointment(
        shopSlug,
        selectedSlot.id,
        serviceType,
        notes
      );

      if (result.success) {
        setSuccess(true);
        setSelectedSlot(null);
        setNotes('');
        setTimeout(() => setSuccess(false), 3000);
        loadSlots();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Get min date (today)
  const minDate = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">📅 Book Appointment</h1>
          <p className="text-gray-600">Schedule your visit with us</p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-lg mb-8 flex items-start gap-3">
            <span className="text-2xl">✅</span>
            <div>
              <h3 className="font-bold">Appointment Booked!</h3>
              <p>We've confirmed your appointment. Check your email for details.</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-8 flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <div className="bg-white rounded-lg p-8 border-2 border-gray-200">
          {/* Service Type */}
          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Service Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {serviceTypes.map(type => (
                <button
                  key={type}
                  onClick={() => setServiceType(type)}
                  className={`px-4 py-2 rounded-lg font-semibold transition ${
                    serviceType === type
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Date */}
          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Select Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={minDate}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
            />
          </div>

          {/* Available Slots */}
          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Available Time Slots
            </label>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">⏳ Loading slots...</div>
            ) : slots.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                📭 No slots available for this date
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {slots.map(slot => (
                  <button
                    key={slot.id}
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-3 rounded-lg font-semibold transition ${
                      selectedSlot?.id === slot.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {slot.time_start}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Additional Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special requirements..."
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none resize-none"
              rows={4}
            />
          </div>

          {/* Book Button */}
          <button
            onClick={handleBooking}
            disabled={!selectedSlot || isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50"
          >
            {isLoading ? '⏳ Booking...' : '📅 Confirm Booking'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppointmentBookingPage;
