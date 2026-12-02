import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import authService from '../services/authService.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [shopSlug, setShopSlug] = useState(() => localStorage.getItem('shopSlug'));

  useEffect(() => {
    let active = true;
    authService.getCurrentUser()
      .then((currentUser) => { if (active) setUser(currentUser); })
      .catch((cause) => { if (active) setError(cause.message); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const register = useCallback(async (email, password, name, phone) => {
    setIsLoading(true);
    setError(null);
    try {
      return await authService.register(email, password, name, phone);
    } catch (cause) {
      const message = cause.message || 'Registration failed';
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const confirmSignUp = useCallback(async (email, code) => {
    setIsLoading(true);
    setError(null);
    try {
      return await authService.confirmSignUp(email, code);
    } catch (cause) {
      const message = cause.message || 'Email verification failed';
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resendConfirmationCode = useCallback(async (email) => {
    try {
      return await authService.resendConfirmationCode(email);
    } catch (cause) {
      return { success: false, error: cause.message || 'Could not resend verification code' };
    }
  }, []);

  const login = useCallback(async (email, password, slug) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await authService.login(email, password, slug);
      setUser(result.customer);
      if (slug) setShopSlug(slug);
      return { success: true, customer: result.customer };
    } catch (cause) {
      const message = cause.message || 'Login failed';
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setShopSlug(null);
    return { success: true };
  }, []);

  const updateProfile = useCallback(async (name, phone) => {
    const result = await authService.updateProfile(name, phone);
    if (result.success) setUser(result.customer);
    else setError(result.error);
    return result;
  }, []);

  const value = useMemo(() => ({
    user,
    isLoading,
    error,
    shopSlug,
    isAuthenticated: Boolean(user),
    register,
    confirmSignUp,
    resendConfirmationCode,
    login,
    logout,
    updateProfile
  }), [user, isLoading, error, shopSlug, register, confirmSignUp, resendConfirmationCode, login, logout, updateProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

export default AuthProvider;
