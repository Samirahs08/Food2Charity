import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiMessageCircle, FiX, FiSend } from "react-icons/fi";

const FAQ_DATA = [
  {
    keywords: ["pickup", "pick up", "collect", "where", "location", "address", "place"],
    question: "Where do I pick up the food?",
    answer: "The pickup location is set by the donor when they list the food. After your request is accepted, you'll see the full pickup address and any special instructions on your **My Requests** page. You can also coordinate timing through the platform.",
  },
  {
    keywords: ["time", "when", "schedule", "hours", "timing", "pickup time"],
    question: "What time can I pick up?",
    answer: "Each donation listing includes a pickup window set by the donor. You'll find the exact date & time on the food details page. After your request is accepted, you can view it under **My Requests**. Please be punctual to keep food fresh!",
  },
  {
    keywords: ["contact", "reach", "call", "phone", "message", "talk", "donor"],
    question: "How do I contact the donor?",
    answer: "For safety, direct contact details aren't shared initially. Once your food request is accepted, you'll see the donor's contact info on **My Requests** page. You can also leave a note when making a request to share your preferred pickup time.",
  },
  {
    keywords: ["available", "food", "browse", "what", "find", "list", "see"],
    question: "What food is available right now?",
    answer: 'You can browse all currently available food donations on our **Available Foods** page. Use search and filters to find exactly what you need. Each listing shows food type, quantity, expiry, and pickup location.',
    link: { to: "/available-foods", label: "Browse Available Foods" },
  },
  {
    keywords: ["how", "works", "process", "steps", "flow", "start", "use"],
    question: "How does Food2Charity work?",
    answer: "It's simple! **Donors** list surplus food with photos, quantity, and pickup details. Our **smart matching engine** connects them with nearby receivers. **Receivers** can browse and request food, then pick it up. The whole process takes just minutes!",
  },
  {
    keywords: ["register", "sign up", "join", "create", "account", "signup"],
    question: "How do I sign up?",
    answer: "Click the **Get Started** button in the top navigation or visit the registration page. Choose your role -- **Donor** (to share food) or **Receiver** (to request food) -- fill in your details, and you're all set!",
    link: { to: "/register", label: "Register Now" },
  },
  {
    keywords: ["donate", "give", "share", "surplus", "extra", "leftover"],
    question: "How do I donate food?",
    answer: "After logging in as a Donor, go to your **Dashboard > Add Donation**. Fill in the food name, category, quantity, expiry time, pickup location, and upload a photo. Your donation will be listed instantly and matched with nearby receivers!",
    link: { to: "/register?role=donor", label: "Start Donating" },
  },
  {
    keywords: ["request", "claim", "get", "need", "want", "receive"],
    question: "How do I request food?",
    answer: "Browse the **Available Foods** page, find food near you, and click **Request This Food**. Add a note if needed, and the donor will be notified. Once accepted, you'll see all pickup details in **My Requests**.",
  },
  {
    keywords: ["safe", "safety", "trust", "verified", "secure", "quality"],
    question: "Is the food safe?",
    answer: "Yes! All donations include expiry dates and freshness info. Donors are verified through our registration process, and receivers can rate donors after pickup -- building trust across the community. We also have admin oversight for flagged items.",
  },
  {
    keywords: ["match", "matching", "algorithm", "smart", "auto"],
    question: "How does matching work?",
    answer: "Our smart matching engine considers **proximity** (how close you are), **urgency** (expiring soon = priority), and **history** (reliable users get priority). When a donation is posted, qualified receivers are notified instantly via real-time alerts!",
  },
  {
    keywords: ["free", "cost", "price", "pay", "charge", "money"],
    question: "Is Food2Charity free?",
    answer: "Absolutely! Food2Charity is completely **free** for both donors and receivers. Our mission is to reduce food waste and help communities -- no fees, no hidden charges. Just sign up and start sharing!",
  },
];

const GREETING = {
  text: "Hi there! I'm the Food2Charity assistant. I can help answer your questions about pickups, donations, and how our platform works. What would you like to know?",
};

const QUICK_REPLIES = [
  "Where to pickup?",
  "What food is available?",
  "How does it work?",
  "How to donate?",
  "How to request food?",
  "Is it free?",
];

function findBestMatch(input) {
  const lower = input.toLowerCase().trim();
  let bestScore = 0;
  let bestMatch = null;

  for (const faq of FAQ_DATA) {
    let score = 0;
    for (const kw of faq.keywords) {
      if (lower.includes(kw)) {
        score += kw.split(" ").length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = faq;
    }
  }

  if (bestMatch && bestScore > 0) return bestMatch;
  return null;
}

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { type: "bot", text: GREETING.text, time: new Date() },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const handleSend = (text) => {
    const question = text || input.trim();
    if (!question) return;

    setMessages((prev) => [...prev, { type: "user", text: question, time: new Date() }]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const match = findBestMatch(question);

      if (match) {
        setMessages((prev) => [
          ...prev,
          { type: "bot", text: match.answer, link: match.link, time: new Date() },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { type: "bot", text: "I'm not sure about that one. Try asking about **pickups**, **available food**, **how to donate**, or **how matching works**. You can also click one of the quick reply buttons below!", time: new Date() },
        ]);
      }
      setIsTyping(false);
    }, 600 + Math.random() * 400);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <motion.button
        id="chatbot-toggle"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-2xl shadow-emerald-500/40 flex items-center justify-center hover:scale-110 hover:shadow-emerald-500/50 transition-all duration-300 group"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <FiX className="w-6 h-6" />
            </motion.span>
          ) : (
            <motion.span key="chat" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
              <FiMessageCircle className="w-6 h-6" />
            </motion.span>
          )}
        </AnimatePresence>

        {!isOpen && (
          <span className="absolute inset-0 rounded-full bg-emerald-400/30 animate-ping" />
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="chatbot-window"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-gray-200/60 flex flex-col overflow-hidden"
            style={{ height: "520px" }}
          >
            <div className="bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 px-5 py-4 flex items-center gap-3 flex-shrink-0">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-sm font-bold text-white">
                F2C
              </div>
              <div className="flex-1">
                <h3 className="text-white font-bold text-sm">Food2Charity Assistant</h3>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-green-200 rounded-full animate-pulse" />
                  <span className="text-green-100 text-xs font-medium">Online - Ready to help</span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors text-white text-sm"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" style={{ scrollBehavior: "smooth" }}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i === messages.length - 1 ? 0.1 : 0 }}
                  className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.type === "bot" && (
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-700 mr-2 flex-shrink-0 mt-1">
                      F2C
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.type === "user"
                        ? "bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-br-md"
                        : "bg-gray-100 text-gray-700 rounded-bl-md"
                    }`}
                  >
                    {msg.text.split("**").map((part, j) =>
                      j % 2 === 1 ? (
                        <strong key={j} className={msg.type === "user" ? "text-white" : "text-gray-900"}>
                          {part}
                        </strong>
                      ) : (
                        <span key={j}>{part}</span>
                      )
                    )}

                    {msg.link && (
                      <Link
                        to={msg.link.to}
                        className="block mt-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-2 rounded-lg hover:bg-emerald-100 transition-colors"
                        onClick={() => setIsOpen(false)}
                      >
                        {msg.link.label}
                      </Link>
                    )}
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-700 flex-shrink-0">
                    F2C
                  </div>
                  <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {messages.length <= 2 && (
              <div className="px-4 pb-2 flex-shrink-0">
                <p className="text-xs text-gray-400 font-medium mb-2">Quick questions:</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_REPLIES.map((q) => (
                    <button
                      key={q}
                      onClick={() => handleSend(q)}
                      className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full font-semibold hover:bg-emerald-100 transition-colors border border-emerald-100"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="px-4 py-3 border-t border-gray-100 bg-white flex-shrink-0">
              <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-1 border border-gray-200 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/30 transition-all">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask me anything..."
                  className="flex-1 bg-transparent text-sm py-2.5 outline-none text-gray-700 placeholder-gray-400"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim()}
                  className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-green-500 text-white flex items-center justify-center text-sm hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <FiSend className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
