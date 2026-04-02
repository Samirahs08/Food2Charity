import { useEffect, useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { motion } from "framer-motion";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const createIcon = (label, bgColor) => {
  return L.divIcon({
    className: "custom-map-marker",
    html: `<div style="
      background: ${bgColor};
      width: 36px; height: 36px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 700; color: white;
      border: 3px solid white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.25);
      position: relative;
    ">${label}</div>
    <div style="
      width: 0; height: 0;
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-top: 8px solid ${bgColor};
      position: absolute;
      bottom: -6px;
      left: 50%;
      transform: translateX(-50%);
    "></div>`,
    iconSize: [36, 44],
    iconAnchor: [18, 44],
    popupAnchor: [0, -44],
  });
};

const donorIcon = createIcon("D", "#10b981");
const receiverIcon = createIcon("R", "#6366f1");
const donationIcon = createIcon("F", "#f59e0b");

const FitBounds = ({ positions }) => {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions.map((p) => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
    }
  }, [positions, map]);
  return null;
};

function parseCoords(locationStr) {
  if (!locationStr) return null;
  const match = locationStr.match(/(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/);
  if (match) {
    const lat = parseFloat(match[1]);
    const lng = parseFloat(match[2]);
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }
  return null;
}

const LocationMap = () => {
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, donationsRes] = await Promise.all([
          axios.get(`${API}/api/admin/users`),
          axios.get(`${API}/api/admin/donations`),
        ]);
        setUsers(usersRes.data || []);
        setDonations(donationsRes.data || []);
      } catch (err) {
        console.error("Failed to fetch map data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const markers = useMemo(() => {
    const result = [];

    if (filter === "all" || filter === "donors" || filter === "receivers") {
      users.forEach((u) => {
        if (filter !== "all" && filter !== (u.role === "donor" ? "donors" : "receivers")) return;
        const coords = parseCoords(u.location);
        if (coords) {
          result.push({
            id: u._id, type: u.role, lat: coords.lat, lng: coords.lng,
            name: u.name, email: u.email, location: u.location, role: u.role,
          });
        }
      });
    }

    if (filter === "all" || filter === "donations") {
      donations.forEach((d) => {
        const coords = parseCoords(d.pickupAddress);
        if (coords) {
          result.push({
            id: d._id, type: "donation", lat: coords.lat, lng: coords.lng,
            name: d.foodName, donorName: d.donorName, status: d.status,
            category: d.category, quantity: `${d.quantity} ${d.unit}`, urgent: d.urgent,
          });
        }
      });
    }

    return result;
  }, [users, donations, filter]);

  const donorCount = markers.filter((m) => m.type === "donor").length;
  const receiverCount = markers.filter((m) => m.type === "receiver").length;
  const donationCount = markers.filter((m) => m.type === "donation").length;

  const defaultCenter = [20.5937, 78.9629];
  const center = markers.length > 0
    ? [markers.reduce((sum, m) => sum + m.lat, 0) / markers.length, markers.reduce((sum, m) => sum + m.lng, 0) / markers.length]
    : defaultCenter;

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 flex justify-center">
        <div className="w-10 h-10 border-4 border-violet-100 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            Location Map
            <span className="text-xs bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full font-semibold">{markers.length} on map</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Real-time view of donors, receivers, and active donations</p>
        </div>
        <div className="flex gap-1.5 bg-gray-50 rounded-xl p-1">
          {[
            { key: "all", label: "All", count: markers.length },
            { key: "donors", label: "Donors", count: donorCount },
            { key: "receivers", label: "Receivers", count: receiverCount },
            { key: "donations", label: "Donations", count: donationCount },
          ].map((tab) => (
            <button key={tab.key} onClick={() => setFilter(tab.key)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${filter === tab.key ? "bg-violet-500 text-white shadow-md shadow-violet-500/30" : "text-gray-600 hover:bg-gray-100"}`}>
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 py-2 bg-gray-50/50 border-b border-gray-100 flex gap-4 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-gray-600"><span className="w-3 h-3 rounded-full bg-emerald-500" /> Donors</div>
        <div className="flex items-center gap-1.5 text-xs text-gray-600"><span className="w-3 h-3 rounded-full bg-indigo-500" /> Receivers</div>
        <div className="flex items-center gap-1.5 text-xs text-gray-600"><span className="w-3 h-3 rounded-full bg-amber-500" /> Donations</div>
      </div>

      {markers.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <svg className="w-7 h-7 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
          </div>
          <p className="text-gray-500 font-medium">No locations available yet</p>
          <p className="text-gray-400 text-sm mt-1">Users with GPS-detected locations will appear here</p>
        </div>
      ) : (
        <div style={{ height: "420px", width: "100%" }}>
          <MapContainer center={center} zoom={5} scrollWheelZoom={true} style={{ height: "100%", width: "100%", borderRadius: "0 0 16px 16px" }}>
            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <FitBounds positions={markers} />
            {markers.map((marker) => (
              <Marker key={`${marker.type}-${marker.id}`} position={[marker.lat, marker.lng]} icon={marker.type === "donor" ? donorIcon : marker.type === "receiver" ? receiverIcon : donationIcon}>
                <Popup>
                  <div style={{ minWidth: "180px", fontFamily: "Outfit, sans-serif" }}>
                    {marker.type === "donation" ? (
                      <>
                        <div style={{ fontWeight: 800, fontSize: "14px", marginBottom: "4px" }}>{marker.name}</div>
                        <div style={{ fontSize: "12px", color: "#6b7280" }}>By: {marker.donorName}</div>
                        <div style={{ fontSize: "12px", color: "#6b7280" }}>{marker.category} - {marker.quantity}</div>
                        <div style={{ marginTop: "6px", display: "inline-block", fontSize: "11px", fontWeight: 600, padding: "2px 8px", borderRadius: "999px", background: marker.status === "completed" ? "#dcfce7" : marker.status === "pending" ? "#fef9c3" : "#dbeafe", color: marker.status === "completed" ? "#16a34a" : marker.status === "pending" ? "#ca8a04" : "#2563eb" }}>{marker.status}</div>
                        {marker.urgent && (<span style={{ marginLeft: "6px", fontSize: "11px", fontWeight: 600, padding: "2px 8px", borderRadius: "999px", background: "#fee2e2", color: "#dc2626" }}>Urgent</span>)}
                      </>
                    ) : (
                      <>
                        <div style={{ fontWeight: 800, fontSize: "14px", marginBottom: "4px" }}>{marker.name}</div>
                        <div style={{ fontSize: "12px", color: "#6b7280" }}>{marker.email}</div>
                        <div style={{ marginTop: "6px", display: "inline-block", fontSize: "11px", fontWeight: 600, padding: "2px 8px", borderRadius: "999px", background: marker.role === "donor" ? "#d1fae5" : "#e0e7ff", color: marker.role === "donor" ? "#059669" : "#4f46e5", textTransform: "capitalize" }}>{marker.role}</div>
                      </>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}
    </motion.div>
  );
};

export default LocationMap;
