import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getToken, pickOne, removeToken, saveToken } from "./api.js";

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [token, setAuthToken] = useState(getToken);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  const logout = useCallback(() => {
    removeToken();
    setAuthToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  const updateToken = useCallback((newToken) => {
    saveToken(newToken);
    setAuthToken(newToken);
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const response = await api.profile();
      setUser(pickOne(response, "user"));
    } catch (error) {
      if (error.status === 401) {
        logout();
      } else {
        throw error;
      }
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setUser(null);
      return;
    }

    loadProfile().catch(() => setLoading(false));
  }, [token, loadProfile]);

  async function login(credentials) {
    const response = await api.signin(credentials);
    const newToken = response?.data?.token;

    if (!newToken) {
      throw new Error("The API did not return an authentication token.");
    }

    updateToken(newToken);
    if (response.data.user) setUser(response.data.user);
  }

  const value = {
    token,
    user,
    loading,
    login,
    logout,
    saveToken: updateToken,
    reloadProfile: loadProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
