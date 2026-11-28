import React, { createContext, useState, useCallback, useEffect } from 'react';
import authService from '../services/authService.js';

// ============================================================================
// CREATE AUTH CONTEXT
// ============================================================================

export const AuthContext = createContext();

// ============================================================================
// AUTH PROVIDER COMPONENT
// ============================================================================

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [shopSlug, setShopSlug] = useState(null);

  // Initialize auth state from localStorage
  useEffect(() => {
    const storedUser = authService.getStoredUser();
    const storedShopSlug = localStorage.getItem('shopSlug');

    if (storedUser) {
      setUser(storedUser);
    }
    if (storedShopSlug) {
      setShopSlug(storedShopSlug);
    }

    setIsLoading(false);
  }, []);

  // Register new user
  const register = useCallback(
    async (email, password, name, phone, slug) => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await authService.register(
          email,
          password,
          name,
          phone,
          slug
        );

        if (result.success) {
          setUser(result.customer);
          setShopSlug(slug);
          return { success: true };
        } else {
          setError(result.error);
          return { success: false, error: result.error };
        }
      } catch (err) {
        const message = err.message || 'Registration failed';
        setError(message);
        return { success: false, error: message };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Login user
  const login = useCallback(async (email, password, slug) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await authService.login(email, password, slug);

      if (result.success) {
        setUser(result.customer);
        setShopSlug(slug);
        return { success: true };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (err) {
      const message = err.message || 'Login failed';
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Logout user
  const logout = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      await authService.logout();
      setUser(null);
      setShopSlug(null);
      return { success: true };
    } catch (err) {
      const message = err.message || 'Logout failed';
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update profile
  const updateProfile = useCallback(async (name, phone) => {
    setError(null);

    try {
      const result = await authService.updateProfile(name, phone);

      if (result.success) {
        setUser(result.customer);
        return { success: true };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (err) {
      const message = err.message || 'Update failed';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  const value = {
    user,
    isLoading,
    error,
    shopSlug,
    isAuthenticated: !!user,
    register,
    login,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// ============================================================================
// CUSTOM HOOK TO USE AUTH
// ============================================================================

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;
