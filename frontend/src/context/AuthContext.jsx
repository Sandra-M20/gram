import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = () => {
      try {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (token && storedUser && storedUser !== 'undefined') {
          const parsedUser = JSON.parse(storedUser);

          // Validate user data structure
          if (parsedUser && parsedUser.name && parsedUser.role) {
            setUser(parsedUser);
          } else {
            console.warn('Invalid user data in localStorage, clearing...');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        }
      } catch (error) {
        console.error('Error loading auth:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (phone, password) => {
    try {
      console.log('Attempting login with phone:', phone);
      const response = await api.post('/auth/login', { phone, password });
      console.log('Login successful:', response.data);

      // Validate user data structure
      if (!response.data || !response.data.user) {
        throw new Error('Invalid response: missing user data');
      }

      const user = response.data.user;

      // Ensure required properties exist
      if (!user.name || !user.role) {
        throw new Error('Invalid user data: missing required properties');
      }

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
      return user;
    } catch (error) {
      console.error('Login error:', error.response?.data || error.message);
      // Clear any corrupted data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      throw error;
    }
  };

  const register = async (formData) => {
    try {
      console.log('🔵 Registering user with data:', formData);
      const { data } = await api.post('/auth/register', formData);
      console.log('✅ Registration successful:', data);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } catch (error) {
      console.error('❌ Registration failed:', error.response?.data || error.message);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
