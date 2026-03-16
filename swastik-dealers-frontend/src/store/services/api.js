// Use same host as the page when on another device (e.g. phone at 10.50.15.144:5173 → API at 10.50.15.144:8000).
// Override with VITE_API_BASE in .env (e.g. http://192.168.1.5:8000/api) if needed.
const getApiBase = () => {
  if (import.meta.env.VITE_API_BASE) return import.meta.env.VITE_API_BASE.replace(/\/$/, '');
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:8000/api`;
  }
  return 'http://127.0.0.1:8000/api';
};
export const API_BASE_URL = getApiBase();

/**
 * Generic fetch wrapper with error handling
 */
async function fetchAPI(endpoint, options = {}) {
  try {
    // Ensure endpoint starts with /
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${API_BASE_URL}${normalizedEndpoint}`;
    
    // Get token from localStorage if available
    const token = localStorage.getItem('auth_token');
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    
    // Add auth token if available and not already set
    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Token ${token}`;
    }
    
    const response = await fetch(url, {
      headers,
      ...options,
    });

    // Handle empty response (backend not running or connection error)
    if (!response || response.status === 0 || response.type === 'error') {
      throw new Error('Network error: Unable to connect to server');
    }

      // Handle empty response body
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        // If it's a successful response but not JSON, return empty data
        if (response.ok) {
          return { data: {}, error: null };
        }
        // For error responses, try to get text
        const errorText = await response.text();
        throw { status: response.status, data: { detail: errorText || response.statusText } };
      }

    if (!response.ok) {
      const errorText = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { detail: errorText || response.statusText };
      }
      
      // For 400 errors, return the full error object so frontend can display field-specific errors
      if (response.status === 400) {
        return { data: null, error: { status: 400, data: errorData } };
      }
      
      return { data: null, error: errorData.detail || errorData.error || `API Error: ${response.status} ${response.statusText}` };
    }

    const data = await response.json();
    return { data, error: null };
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    
    // If error is an object with status (from 400 handling)
    if (error && typeof error === 'object' && error.status) {
      return { data: null, error: error };
    }
    
    // Check if it's a network error
    if (error.message && (
        error.message.includes('Failed to fetch') || 
        error.message.includes('NetworkError') || 
        error.message.includes('ERR_EMPTY_RESPONSE') ||
        error.message.includes('Unable to connect'))) {
      return { 
        data: null, 
        error: `Unable to connect to server. Please check if the backend is running on ${API_BASE_URL.replace(/\/api\/?$/, '')}` 
      };
    }
    return { data: null, error: error.message || String(error) };
  }
}

/**
 * Properties API
 */
export const propertiesAPI = {
  /**
   * Fetch all properties with optional filters
   */
  fetchProperties: async (filters = {}) => {
    const params = new URLSearchParams();
    
    if (filters.areaId) params.append('area_id', filters.areaId);
    if (filters.areaName) params.append('area', filters.areaName);
    if (filters.city) params.append('city', filters.city);
    if (filters.state) params.append('state', filters.state);
    if (filters.bhk) params.append('bhk', filters.bhk);
    if (filters.property_type) params.append('property_type', filters.property_type);
    if (filters.search) params.append('search', filters.search);
    if (filters.minPrice) params.append('min_price', filters.minPrice);
    if (filters.maxPrice) params.append('max_price', filters.maxPrice);
    if (filters.is_rental !== null && filters.is_rental !== undefined) {
      params.append('is_rental', filters.is_rental);
    }
    if (filters.rental_type) params.append('rental_type', filters.rental_type);
    if (filters.price_tier) params.append('price_tier', filters.price_tier);

    const queryString = params.toString();
    const endpoint = `/properties/${queryString ? `?${queryString}` : ''}`;
    
    return fetchAPI(endpoint);
  },

  /**
   * Fetch a single property by ID
   */
  fetchPropertyById: async (id) => {
    return fetchAPI(`/properties/${id}/`);
  },

  /**
   * Create a property (sellers only)
   */
  createProperty: async (data) => {
    return fetchAPI('/properties/create/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * List buyer photos for a property
   */
  fetchBuyerPhotos: async (propertyId) => {
    return fetchAPI(`/properties/${propertyId}/buyer-photos/`);
  },

  /**
   * Request to buy a property (buyers only). Sends email to seller with buyer info.
   */
  requestBuy: async (propertyId, data = {}) => {
    return fetchAPI(`/properties/${propertyId}/request-buy/`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Upload a buyer photo for a property (buyers only)
   */
  uploadBuyerPhoto: async (propertyId, formData) => {
    const token = localStorage.getItem('auth_token');
    const url = `${API_BASE_URL}/properties/${propertyId}/buyer-photos/`;
    const response = await fetch(url, {
      method: 'POST',
      headers: token ? { 'Authorization': `Token ${token}` } : {},
      body: formData,
    });
    if (!response.ok) {
      const text = await response.text();
      let err;
      try { err = JSON.parse(text); } catch { err = { detail: text }; }
      return { data: null, error: err };
    }
    const data = await response.json();
    return { data, error: null };
  },

  /**
   * Fetch properties by area
   */
  fetchPropertiesByArea: async (areaName, areaId = null) => {
    const filters = { areaName };
    if (areaId) filters.areaId = areaId;
    return propertiesAPI.fetchProperties(filters);
  },
};

/**
 * Stories API
 */
export const storiesAPI = {
  /**
   * Fetch all neighborhood stories
   */
  fetchStories: async () => {
    return fetchAPI('/stories/');
  },

  /**
   * Fetch a single story by ID
   */
  fetchStoryById: async (id) => {
    return fetchAPI(`/stories/${id}/`);
  },
};

/**
 * Locations API
 */
export const locationsAPI = {
  /**
   * Fetch all states
   */
  fetchStates: async () => {
    return fetchAPI('/states/');
  },

  /**
   * Fetch cities by state
   */
  fetchCitiesByState: async (stateId) => {
    return fetchAPI(`/states/${stateId}/cities/`);
  },

  /**
   * Fetch areas by city
   */
  fetchAreasByCity: async (cityId) => {
    return fetchAPI(`/cities/${cityId}/areas/`);
  },
};

/**
 * Chat API
 */
export const chatAPI = {
  /**
   * Get all messages for a user
   */
  getMessages: async (userId) => {
    return fetchAPI(`/chat/messages/?user_id=${userId}`);
  },

  /**
   * Save a chat message
   */
  saveMessage: async (userId, role, content) => {
    return fetchAPI('/chat/messages/', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId,
        role: role,
        content: content,
      }),
    });
  },
};

/**
 * User API
 */
export const userAPI = {
  /**
   * Save user role to database
   */
  saveUserRole: async (userId, role) => {
    return fetchAPI('/users/role/', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId,
        role: role,
      }),
    });
  },

  /**
   * Get user role
   */
  getUserRole: async (userId) => {
    return fetchAPI(`/users/role/?user_id=${userId}`);
  },
};

/**
 * Authentication API
 */
export const authAPI = {
  /**
   * Sign up new user
   */
  signUp: async (userData) => {
    return fetchAPI('/auth/signup/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  /**
   * Login user
   */
  login: async (credentials) => {
    return fetchAPI('/auth/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  /**
   * Logout user
   */
  logout: async () => {
    return fetchAPI('/auth/logout/', {
      method: 'POST',
    });
  },

  /**
   * Check authentication status
   */
  checkAuth: async () => {
    return fetchAPI('/auth/check-auth/');
  },

  /**
   * Get user profile (current user)
   */
  getProfile: async () => {
    return fetchAPI('/auth/profile/');
  },

  /**
   * Get public profile by user id (username, email, phone, profile_pic, role, badges)
   */
  getPublicProfile: async (userId) => {
    return fetchAPI(`/auth/profile/${userId}/`);
  },

  /**
   * Send OTP to registered email (requires auth)
   */
  sendOtp: async () => {
    return fetchAPI('/auth/send-otp/', { method: 'POST' });
  },

  /**
   * Verify OTP and mark email verified (requires auth)
   */
  verifyOtp: async (otp) => {
    return fetchAPI('/auth/verify-otp/', {
      method: 'POST',
      body: JSON.stringify({ otp }),
    });
  },

  /**
   * Request password reset OTP (no auth) - send OTP to email
   */
  forgotPasswordRequest: async (email) => {
    return fetchAPI('/auth/forgot-password/', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  /**
   * Reset password with OTP (no auth)
   */
  forgotPasswordReset: async (email, otp, newPassword) => {
    return fetchAPI('/auth/forgot-password/reset/', {
      method: 'POST',
      body: JSON.stringify({ email, otp, new_password: newPassword }),
    });
  },
};

export default {
  propertiesAPI,
  storiesAPI,
  locationsAPI,
  chatAPI,
  userAPI,
  authAPI,
};
