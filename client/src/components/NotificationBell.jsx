import { useContext, useState, useRef, useEffect } from "react";
import { SocketContext } from "../providers/SocketProvider";
import { motion, AnimatePresence } from "framer-motion";
import { FiBell } from "react-icons/fi";

const eventConfig = {
  'donation:new':    { color: 'text-emerald-600', bg: 'bg-emerald-50', label: 'New Donation' },
  'match:assigned':  { color: 'text-blue-600',    bg: 'bg-blue-50',    label: 'Match Assigned' },
  'match:approved':  { color: 'text-green-600',   bg: 'bg-green-50',   label: 'Match Approved' },
  'request:accepted':{ color: 'text-violet-600',  bg: 'bg-violet-50',  label: 'Request Accepted' },
  'status:updated':  { color: 'text-amber-600',   bg: 'bg-amber-50',   label: 'Status Updated' },
};

const NotificationBell = () => {
  const { events } = useContext(SocketContext);
  const [isOpen, setIsOpen] = useState(false);
  const [lastSeenCount, setLastSeenCount] = useState(0);
  const ref = useRef(null);

  const unreadCount = Math.max(0, events.length - lastSeenCount);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOpen = () => {
    setIsOpen(!isOpen);
    if (!isOpen) setLastSeenCount(events.length);
  };

  const formatTime = (time) => {
    const d = new Date(time);
    const now = new Date();
    const diff = (now - d) / 1000;
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggleOpen}
        className="relative w-10 h-10 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-colors"
      >
        <FiBell className="w-5 h-5 text-gray-600" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-md"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-800 text-sm">Notifications</h3>
              <span className="text-xs text-gray-400">{events.length} total</span>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {events.length === 0 ? (
                <div className="py-8 text-center">
                  <FiBell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-400 font-medium">No notifications yet</p>
                </div>
              ) : (
                events.slice(0, 20).map((event, i) => {
                  const config = eventConfig[event.type] || eventConfig['status:updated'];
                  return (
                    <div key={i} className="px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-lg ${config.bg} flex items-center justify-center flex-shrink-0`}>
                          <div className={`w-2.5 h-2.5 rounded-full ${config.color === 'text-emerald-600' ? 'bg-emerald-500' : config.color === 'text-blue-600' ? 'bg-blue-500' : config.color === 'text-green-600' ? 'bg-green-500' : config.color === 'text-violet-600' ? 'bg-violet-500' : 'bg-amber-500'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold ${config.color}`}>{config.label}</p>
                          <p className="text-xs text-gray-500 truncate">
                            {event.data?.foodName || event.data?.donationName || event.data?.title || 'Platform event'}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">{formatTime(event.time)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
