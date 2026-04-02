import { createContext, useEffect, useState } from "react";
import axios from "axios";

export const AuthContext = createContext(null);
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On app load - restore session from stored JWT
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      axios
        .get(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => setUser(res.data.user))
        .catch(() => localStorage.removeItem("token"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // Register - POST /api/auth/register
  const registerUser = async (data) => {
    const res = await axios.post(`${API}/api/auth/register`, data);
    const { token, user: newUser } = res.data;
    localStorage.setItem("token", token);
    setUser(newUser);
    return newUser;
  };

  // Login - POST /api/auth/login
  const loginUser = async (data) => {
    const res = await axios.post(`${API}/api/auth/login`, data);
    const { token, user: loggedIn } = res.data;
    localStorage.setItem("token", token);
    setUser(loggedIn);
    return loggedIn;
  };

  const logOut = async () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const getAuthHeader = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const value = { user, setUser, loading, registerUser, loginUser, logOut, getAuthHeader };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
