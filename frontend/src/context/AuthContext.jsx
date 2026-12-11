import { createContext, useState, useEffect, useCallback } from "react";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    return sessionStorage.getItem("token");
  });
  const [user, setUser] = useState(() => {
    const storedUser = sessionStorage.getItem("user");
    try {
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      sessionStorage.removeItem("user");
      return null;
    }
  });

  const login = (data) => {
    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("user", JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);
  };
  const logout = useCallback(() => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    setToken(null);
    setUser(null);
  }, []);
  useEffect(() => {
    const handelUnauthorized = () => {
      logout();
    };
    window.addEventListener("auth:unauthorized", handelUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handelUnauthorized);
    };
  }, [logout]);
  const updateUser = (updatedFields) => {
    if (!user) return;

    const updatedUser = {
      ...user,
      ...updatedFields,
    };

    sessionStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };
  const value = {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
