import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, animate } from "framer-motion";
import Chatbot from "../components/Chatbot";
import { FiMapPin, FiZap, FiBarChart2, FiShield, FiGlobe, FiSmartphone, FiArrowRight, FiPackage, FiHeart, FiUsers } from "react-icons/fi";

function useCounter(target, duration = 2000, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    const controls = animate(0, target, {
      duration: duration / 1000,
      ease: "easeOut",
      onUpdate: (v) => setValue(Math.floor(v)),
    });
    return () => controls.stop();
  }, [target, duration, start]);
  return value;
}

function useInView(threshold = 0.3) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

const StatCard = ({ value, suffix, label, icon: Icon, start }) => {
  const count = useCounter(value, 2000, start);
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-center">
      <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-2">
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div className="text-4xl font-black text-white">{count.toLocaleString()}{suffix}</div>
      <div className="text-green-200 text-sm mt-1 font-medium">{label}</div>
    </motion.div>
  );
};

const LandingPage = () => {
  const [statsRef, statsInView] = useInView(0.3);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const steps = [
    { num: "01", title: "Post Surplus Food", desc: "Donors list available food with photos, quantity, expiry date, and pickup location in under 2 minutes.", color: "from-emerald-400 to-green-600" },
    { num: "02", title: "Smart Matching", desc: "Our algorithm instantly connects donors with nearby verified receivers based on location and need.", color: "from-teal-400 to-emerald-600" },
    { num: "03", title: "Pick Up & Share", desc: "Receivers claim food, coordinate pickup, and meals reach those in need -- waste eliminated.", color: "from-green-400 to-teal-600" },
  ];

  const features = [
    { icon: FiMapPin, title: "Location Matching", desc: "Leaflet-powered maps connect donors and receivers within your neighbourhood in real time." },
    { icon: FiZap, title: "Real-Time Alerts", desc: "Socket.io pushes live notifications the moment food is posted or a match is made." },
    { icon: FiBarChart2, title: "Impact Analytics", desc: "Track your donations, meals saved, and city-wide impact with beautiful Recharts dashboards." },
    { icon: FiShield, title: "Verified & Secure", desc: "JWT auth with bcrypt hashing keeps every donor and receiver account safe and trusted." },
    { icon: FiGlobe, title: "Community Driven", desc: "Donors, receivers, and admins collaborate on one unified platform to end food waste." },
    { icon: FiSmartphone, title: "Mobile First", desc: "Fully responsive design works seamlessly on phones, tablets, and desktops." },
  ];

  return (
    <div className="overflow-hidden">

      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-emerald-950 to-gray-900 overflow-hidden pt-20">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-teal-400/15 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-10 w-64 h-64 bg-green-600/10 rounded-full blur-2xl" />

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 px-4 py-2 rounded-full text-sm font-medium mb-8 backdrop-blur-sm">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            Food2Charity -- Reducing Food Waste - One Meal at a Time
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}
            className="text-6xl md:text-7xl lg:text-8xl font-black text-white leading-[1.05] mb-6 tracking-tight">
            Bridging<br />
            <span className="bg-gradient-to-r from-emerald-400 via-green-300 to-teal-400 bg-clip-text text-transparent">Surplus to Need</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25 }}
            className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
            Food2Charity connects food donors with receivers through smart automation, real-time tracking, and intelligent matching -- turning surplus into hope.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/register?role=donor" id="cta-donate"
              className="group relative inline-flex items-center gap-3 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-white font-bold py-4 px-10 rounded-full text-lg shadow-2xl shadow-emerald-500/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-emerald-400/50">
              Donate Food
              <FiArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              <span className="absolute inset-0 rounded-full bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
            <Link to="/register?role=receiver" id="cta-receive"
              className="group inline-flex items-center gap-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white font-bold py-4 px-10 rounded-full text-lg transition-all duration-300 hover:-translate-y-1">
              Request Food
              <FiArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
            className="mt-20 flex flex-col items-center gap-2">
            <span className="text-gray-500 text-sm">Scroll to explore</span>
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-6 h-10 border-2 border-gray-600 rounded-full flex items-start justify-center pt-2">
              <div className="w-1.5 h-3 bg-emerald-400 rounded-full" />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      <section ref={statsRef} className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-3xl font-black text-white mb-2">Our Impact So Far</h2>
            <p className="text-green-100">Real numbers, real change.</p>
          </motion.div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard value={12480} suffix="+" label="Donations Made" icon={FiPackage} start={statsInView} />
            <StatCard value={48500} suffix="+" label="Meals Saved" icon={FiHeart} start={statsInView} />
            <StatCard value={38}    suffix=""  label="Cities Covered" icon={FiMapPin} start={statsInView} />
            <StatCard value={6200}  suffix="+" label="Families Helped" icon={FiUsers} start={statsInView} />
          </div>
        </div>
      </section>

      <section className="py-28 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
            <span className="inline-block bg-emerald-50 text-emerald-600 text-sm font-semibold px-4 py-1.5 rounded-full mb-4 border border-emerald-100">Simple Process</span>
            <h2 className="text-5xl font-black text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">Three steps stand between surplus food and a family's next meal. We make it effortless.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-16 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-emerald-200 via-green-300 to-emerald-200 z-0" />
            {steps.map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                className="relative z-10 text-center group">
                <div className={`w-32 h-32 mx-auto mb-6 rounded-3xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-xl group-hover:shadow-2xl group-hover:-translate-y-2 transition-all duration-300`}>
                  <span className="text-4xl font-black text-white/80">{step.num}</span>
                </div>
                <div className="text-xs font-black text-emerald-500 tracking-widest mb-2">STEP {step.num}</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-500 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mt-16">
            <Link to="/register" className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white font-bold py-4 px-12 rounded-full text-lg shadow-lg shadow-emerald-500/30 hover:-translate-y-1 hover:shadow-emerald-400/50 transition-all duration-300">
              Get Started Free <FiArrowRight />
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="py-28 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
            <span className="inline-block bg-emerald-50 text-emerald-600 text-sm font-semibold px-4 py-1.5 rounded-full mb-4 border border-emerald-100">Platform Features</span>
            <h2 className="text-5xl font-black text-gray-900 mb-4">Built for Impact</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">Every feature designed to make food sharing faster, smarter, and more reliable.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                  <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                    <Icon className="w-7 h-7 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24 bg-gradient-to-br from-gray-900 via-emerald-950 to-gray-900 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-5xl font-black text-white mb-6">Ready to make a difference?</motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
            className="text-xl text-gray-300 mb-10">Join thousands of donors and receivers building a hunger-free community.</motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register?role=donor" className="bg-gradient-to-r from-emerald-500 to-green-500 text-white font-bold py-4 px-10 rounded-full text-lg hover:-translate-y-1 transition-all shadow-lg shadow-emerald-500/30">
              Start Donating
            </Link>
            <Link to="/register?role=receiver" className="bg-white/10 border border-white/30 text-white font-bold py-4 px-10 rounded-full text-lg hover:bg-white/20 hover:-translate-y-1 transition-all backdrop-blur-sm">
              Find Food Near Me
            </Link>
          </motion.div>
        </div>
      </section>

      <Chatbot />
    </div>
  );
};

export default LandingPage;
