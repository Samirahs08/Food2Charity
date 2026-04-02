import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { AuthContext } from "./AuthProvider";

export const SocketContext = createContext({ events: [] });

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const SocketProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    if (!user) return;

    const s = io(API, { withCredentials: true });

    s.on("connect", () => {
      console.log("Socket connected:", s.id);
      s.emit("join:role", user.role);
    });

    const eventTypes = ["donation:new", "match:assigned", "match:approved", "request:accepted", "status:updated"];
    eventTypes.forEach((type) => {
      s.on(type, (data) => {
        setEvents((prev) => [{ type, data, time: new Date() }, ...prev].slice(0, 50));
      });
    });

    return () => s.disconnect();
  }, [user]);

  return <SocketContext.Provider value={{ events }}>{children}</SocketContext.Provider>;
};

export default SocketProvider;
