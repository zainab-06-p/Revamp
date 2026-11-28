import { apiClient } from './apiClient.js';

// ============================================================================
// APPOINTMENTS SERVICE
// ============================================================================

export const appointmentService = {
  // Get available slots
  async getAvailableSlots(shopSlug, date, serviceType = null) {
    try {
      let endpoint = `/appointments/available-slots?shopSlug=${shopSlug}&date=${date}`;
      if (serviceType) {
        endpoint += `&serviceType=${serviceType}`;
      }
      const response = await apiClient.get(endpoint);
      return {
        success: true,
        slots: response.slots,
        count: response.count
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Book appointment
  async bookAppointment(shopSlug, slotId, serviceType, notes = '') {
    try {
      const response = await apiClient.post('/appointments/book', {
        shopSlug,
        slotId,
        serviceType,
        notes
      });

      return {
        success: true,
        appointment: response.appointment,
        slot: response.slot
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get my appointments
  async getMyAppointments(shopSlug = null, status = null) {
    try {
      let endpoint = '/appointments/my-appointments';
      const params = [];
      if (shopSlug) params.push(`shopSlug=${shopSlug}`);
      if (status) params.push(`status=${status}`);
      if (params.length > 0) {
        endpoint += '?' + params.join('&');
      }

      const response = await apiClient.get(endpoint);
      return {
        success: true,
        appointments: response.appointments,
        count: response.count
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get appointment details
  async getAppointment(appointmentId) {
    try {
      const response = await apiClient.get(`/appointments/${appointmentId}`);
      return {
        success: true,
        appointment: response.appointment
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Cancel appointment
  async cancelAppointment(appointmentId) {
    try {
      const response = await apiClient.post(
        `/appointments/${appointmentId}/cancel`,
        {}
      );
      return {
        success: true,
        message: response.message
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Create appointment slots (admin only)
  async createSlot(shopSlug, date, timeStart, timeEnd, serviceType, providerName = '', maxCapacity = 1) {
    try {
      const response = await apiClient.post('/appointments/slots/create', {
        shopSlug,
        date,
        time_start: timeStart,
        time_end: timeEnd,
        serviceType,
        providerName,
        maxCapacity
      });

      return {
        success: true,
        slot: response.slot
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
};

export default appointmentService;
