// API requests use the runtime API URL and Cognito ID token.
import authService from './authService.js';

let configPromise;
async function getApiBaseUrl() {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL.replace(/\/$/, '');
  if (!configPromise) {
    configPromise = fetch('/config.json', { cache: 'no-store' }).then(async (response) => {
      if (!response.ok) throw new Error('AWS runtime configuration is unavailable.');
      const config = await response.json();
      if (!config.apiUrl) throw new Error('AWS API URL is missing from runtime configuration.');
      return config.apiUrl.replace(/\/$/, '');
    });
  }
  return configPromise;
}

class APIClient {
  async getToken() {
    return authService.getIdToken();
  }

  async request(endpoint, options = {}) {
    const baseURL = await getApiBaseUrl();
    const url = `${baseURL}${endpoint}`;
    const isPublicEndpoint = endpoint.startsWith('/api/public/');
    const headers = {
      ...(options.method === 'GET' && isPublicEndpoint ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers
    };

    // Public storefront routes intentionally never receive an owner credential.
    const token = isPublicEndpoint ? null : await this.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  }

  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new APIClient();
