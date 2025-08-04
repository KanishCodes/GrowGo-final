// growgo-frontend/src/context/AuthContext.tsx
import React, { createContext, useState, useEffect, useContext, ReactNode, FC, useCallback } from 'react'; // <-- ADDED useCallback here
import { useRouter } from 'next/router';
import api from '@/utils/api';
import { AxiosError } from 'axios';

// Define the shape of a User object for storing in context/localStorage
interface User {
  id: string;
  email: string;
  name: string | null;
  role: 'FARMER' | 'BUSINESS';
}

// Define the shape of the successful authentication response from the backend API
interface AuthResponse {
  id: string;
  email: string;
  name: string | null;
  role: 'FARMER' | 'BUSINESS';
  token: string;
}

// Define the shape of the AuthContext's value
interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, name: string, password: string, role: 'FARMER' | 'BUSINESS') => Promise<void>;
  logout: () => void;
}

// Create the AuthContext.
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// AuthProvider component to wrap the entire application and manage authentication state
export const AuthProvider: FC<{ children: ReactNode }> = ({ children }): React.JSX.Element => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Memoize the logout function using useCallback
  const logout = useCallback(() => { // <-- Wrapped logout in useCallback
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
    router.push('/login');
  }, [router]); // Dependencies for logout: router

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');

    if (storedUser && storedToken) {
      try {
        const parsedUser: User = JSON.parse(storedUser);
        setUser(parsedUser);
        setToken(storedToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      } catch (error) {
        console.error("Failed to parse user data from localStorage:", error);
        logout();
      }
    }
    setIsLoading(false);
  }, [logout]); // 'logout' is now a stable dependency

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.post<AuthResponse>('/auth/login', { email, password });
      const { id, email: userEmail, name, role, token: newToken } = res.data;

      const userData: User = { id, email: userEmail, name, role };
      setUser(userData);
      setToken(newToken);

      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', newToken);

      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

      if (role === 'FARMER') {
        router.push('/farmer/dashboard');
      } else if (role === 'BUSINESS') {
        router.push('/business/dashboard');
      }
    } catch (error: unknown) {
      let errorMessage: string;

      if (error instanceof AxiosError) {
        errorMessage = error.response?.data?.message || error.message || 'An Axios error occurred during login.';
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = 'An unexpected error occurred during login.';
      }
      console.error('Login failed:', errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, name: string, password: string, role: 'FARMER' | 'BUSINESS') => {
    setIsLoading(true);
    try {
      const res = await api.post<AuthResponse>('/auth/register', { email, name, password, role });
      const { id, email: userEmail, name: userName, role: userRole, token: newToken } = res.data;

      const userData: User = { id, email: userEmail, name: userName, role: userRole };
      setUser(userData);
      setToken(newToken);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', newToken);

      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

      if (userRole === 'FARMER') {
        router.push('/farmer/dashboard');
      } else if (userRole === 'BUSINESS') {
        router.push('/business/dashboard');
      }
    } catch (error: unknown) {
      let errorMessage: string;

      if (error instanceof AxiosError) {
        errorMessage = error.response?.data?.message || error.message || 'An Axios error occurred during registration.';
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = 'An unexpected error occurred during registration.';
      }
      console.error('Registration failed:', errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};