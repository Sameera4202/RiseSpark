import { useState, useEffect } from "react";
import { Sparkles, Heart, Clock, ArrowRight, Github, Twitter, Instagram, Linkedin, Shield, Mail, Phone, Target, Compass, Award } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import QuoteCard from "./components/QuoteCard";
import ProductivityTips from "./components/ProductivityTips";
import Affirmations from "./components/Affirmations";
import GoalManager from "./components/GoalManager";
import Statistics from "./components/Statistics";
import FavoritesModal from "./components/FavoritesModal";
import TypingHeading from "./components/TypingHeading";
import RippleButton from "./components/RippleButton";
import { Quote, DashboardStats } from "./types";

const INITIAL_QUOTE: Quote = {
  text: "Begin today with the belief that something extraordinary is about to emerge.",
  author: "Curation Team",
  category: "Life",
  isAi: false
};

const TOP_TICKER_QUOTES = [
  "Focus on progress, not perfection.",
  "Your energy introduces you before you even speak.",
  "Small daily improvements over time lead to stunning results.",
  "You do not find happy life. You make it.",
  "Doubt kills more dreams than failure ever will.",
  "Work hard in silence, let your success be your noise."
];

export default function App() {
  const [currentQuote, setCurrentQuote] = useState<Quote>(INITIAL_QUOTE);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [favorites, setFavorites] = useState<Quote[]>([]);
  const [isFavsOpen, setIsFavsOpen] = useState(false);
  
  // Parallax translation offset
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });

  // Stats state
  const [stats, setStats] = useState<DashboardStats>({
    quotesGenerated: 1,
    tipsViewed: 0,
    goalsCompleted: 0,
    streakDays: 1,
    lastActiveDate: ""
  });

  // Toast notifications array for stacking support
  const [toasts, setToasts] = useState<Array<{ id: string; message: string }>>([]);

  // Ticker Text cycle
  const [tickerIdx, setTickerIdx] = useState(0);

  // Modal disclosures for Footer Info links
  const [activeDialog, setActiveDialog] = useState<"about" | "contact" | "privacy" | null>(null);

  // Initialize and load preferences from LocalStorage
  useEffect(() => {
    // 1. Favorites setup
    try {
      const storedFavs = localStorage.getItem("favorite_quotes");
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs));
      }
    } catch (e) {
      console.error("Favorites load error", e);
    }

    // 2. Stats & Streaks Calculator
    try {
      const storedStatsStr = localStorage.getItem("user_statistics_v2");
      const todayStr = new Date().toISOString().split("T")[0];

      let initialStats: DashboardStats = {
        quotesGenerated: 1,
        tipsViewed: 0,
        goalsCompleted: 0,
        streakDays: 1,
        lastActiveDate: todayStr
      };

      if (storedStatsStr) {
        const parsed = JSON.parse(storedStatsStr) as DashboardStats;
        const lastActive = parsed.lastActiveDate;
        
        if (!lastActive) {
          initialStats = { ...parsed, streakDays: 1, lastActiveDate: todayStr };
        } else if (lastActive === todayStr) {
          initialStats = parsed;
        } else {
          // Check if visited yesterday
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split("T")[0];

          if (lastActive === yesterdayStr) {
            initialStats = {
              ...parsed,
              streakDays: parsed.streakDays + 1,
              lastActiveDate: todayStr
            };
          } else {
            // Streak reset
            initialStats = {
              ...parsed,
              streakDays: 1,
              lastActiveDate: todayStr
            };
          }
        }
      }

      setStats(initialStats);
      localStorage.setItem("user_statistics_v2", JSON.stringify(initialStats));
    } catch (e) {
      console.error(e);
    }

    // 3. Set off rotation interval for ticker banner
    const interval = setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % TOP_TICKER_QUOTES.length);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  // Subtle interactive parallax calculation handler
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.04;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.04;
    setParallaxOffset({ x, y });
  };

  // Toast trigger callback
  const triggerToast = (message: string) => {
    const id = Date.now().toString() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  // Load a quote (Gemini Backend or Fallback inline)
  const generateNewQuote = async (category?: string) => {
    setQuoteLoading(true);
    const apiCat = category && category !== "General" ? category : "";
    try {
      const res = await fetch(`/api/quote?category=${encodeURIComponent(apiCat)}`);
      if (res.ok) {
        const data = await res.json();
        setCurrentQuote(data);

        // Update statistical counters
        setStats((prev) => {
          const updated = { ...prev, quotesGenerated: prev.quotesGenerated + 1 };
          localStorage.setItem("user_statistics_v2", JSON.stringify(updated));
          return updated;
        });
      }
    } catch (err) {
      console.error("Quote fetch error", err);
    } finally {
      setQuoteLoading(false);
    }
  };

  // Add/Remove favorite quotes toggle helper
  const handleToggleFavorite = (quote: Quote) => {
    const exists = favorites.some((q) => q.text === quote.text);
    let updated;
    if (exists) {
      updated = favorites.filter((q) => q.text !== quote.text);
      triggerToast("Quote removed from favorites.");
    } else {
      updated = [quote, ...favorites];
      triggerToast("Quote appended to favorites! ❤️");
    }
    setFavorites(updated);
    localStorage.setItem("favorite_quotes", JSON.stringify(updated));
  };

  const handleRemoveFavorite = (quote: Quote) => {
    const updated = favorites.filter((q) => q.text !== quote.text);
    setFavorites(updated);
    localStorage.setItem("favorite_quotes", JSON.stringify(updated));
  };

  // Increments tip read count
  const handleViewedTip = () => {
    setStats((prev) => {
      const updated = { ...prev, tipsViewed: prev.tipsViewed + 1 };
      localStorage.setItem("user_statistics_v2", JSON.stringify(updated));
      return updated;
    });
  };

  // Decrements/Increments completed goals
  const handleGoalStatusChanged = (isCompleted: boolean) => {
    setStats((prev) => {
      const updated = {
        ...prev,
        goalsCompleted: isCompleted 
          ? prev.goalsCompleted + 1 
          : Math.max(0, prev.goalsCompleted - 1)
      };
      localStorage.setItem("user_statistics_v2", JSON.stringify(updated));
      return updated;
    });
  };

  const isCurrentQuoteFavorited = favorites.some((q) => q.text === currentQuote.text);

  return (
    <div className="min-h-screen bg-[#fafbfc] text-slate-800 selection:bg-teal-100 selection:text-teal-800 relative overflow-hidden flex flex-col justify-between">
      
      {/* Moving Ambient Glowing Bleeds - shades of teal, cyan, purple, and pink */}
      <motion.div 
        animate={{
          x: [0, 40, -30, 0],
          y: [0, -50, 40, 0],
          scale: [1, 1.12, 0.9, 1]
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute top-[-100px] left-[-150px] w-[500px] h-[500px] bg-teal-300/15 rounded-full blur-[140px] pointer-events-none z-0" 
      />
      <motion.div 
        animate={{
          x: [0, -60, 50, 0],
          y: [0, 40, -40, 0],
          scale: [1, 0.9, 1.15, 1]
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute top-[25%] right-[-100px] w-[600px] h-[600px] bg-cyan-300/15 rounded-full blur-[160px] pointer-events-none z-0" 
      />
      <motion.div 
        animate={{
          x: [0, 50, -40, 0],
          y: [0, -30, 50, 0],
          scale: [1, 1.1, 0.95, 1]
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute bottom-[-150px] left-[10%] w-[550px] h-[550px] bg-purple-300/12 rounded-full blur-[140px] pointer-events-none z-0" 
      />
      <motion.div 
        animate={{
          x: [0, -30, 30, 0],
          y: [0, 60, -50, 0],
          scale: [1, 0.92, 1.08, 1]
        }}
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute bottom-10 right-[-120px] w-[500px] h-[500px] bg-pink-300/15 rounded-full blur-[130px] pointer-events-none z-0" 
      />

      {/* 1. Subtle Premium Ticker Mind-Blocker Bar */}
      <div className="bg-white/40 border-b border-white/60 backdrop-blur-md text-slate-700 text-xs py-2 px-4 font-bold tracking-wide flex items-center justify-center gap-2.5 overflow-hidden relative z-10 select-none">
        <Clock className="w-3.5 h-3.5 animate-pulse text-teal-500 shrink-0" />
        <span className="opacity-80 uppercase tracking-widest text-[9px] font-black text-teal-600 shrink-0">
          Decide Focus:
        </span>
        <AnimatePresence mode="wait">
          <motion.p
            key={tickerIdx}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="italic text-center truncate pr-1 text-slate-800 font-bold"
          >
            "{TOP_TICKER_QUOTES[tickerIdx]}"
          </motion.p>
        </AnimatePresence>
      </div>

      {/* 2. PREMIUM HEADER STRUCTURE */}
      <header className="sticky top-0 z-40 bg-white/60 border-b border-white/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-teal-400 via-cyan-500 to-purple-650 rounded-xl flex items-center justify-center text-white shadow-md shadow-teal-500/15 animate-float">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-black text-base md:text-xl tracking-tight leading-none text-slate-900 bg-clip-text text-transparent bg-gradient-to-r from-teal-650 to-purple-800">
                Daily Motivation
              </h1>
              <span className="text-[9px] text-teal-600 tracking-widest font-black uppercase mt-1 block">
                PEAK SYSTEM
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Bookmarks bar launcher */}
            <RippleButton
              id="launcher-favs-btn"
              onClick={() => setIsFavsOpen(true)}
              className="relative px-4 py-2 rounded-xl text-xs font-black bg-teal-50/80 text-teal-650 hover:bg-teal-100/80 border border-teal-200/50 flex items-center gap-2 transform transition-all duration-300 shadow-sm"
            >
              <Heart className="w-3.5 h-3.5 fill-current text-pink-500 animate-pulse" />
              <span>Bookmarks</span>
              {favorites.length > 0 && (
                <span className="px-1.5 h-4.5 bg-gradient-to-r from-pink-500 to-purple-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {favorites.length}
                </span>
              )}
            </RippleButton>
          </div>
        </div>
      </header>

      {/* 3. HERO & METRIC PARALLAX HIGHLIGHT */}
      <section 
        onMouseMove={handleMouseMove}
        className="relative py-16 lg:py-24 overflow-hidden border-b border-white/50 bg-gradient-to-b from-white to-slate-50/50"
      >
        {/* Parallax Bubble elements */}
        <motion.div 
          style={{ x: parallaxOffset.x * 1.5, y: parallaxOffset.y * 1.5 }}
          className="absolute top-1/4 right-1/4 w-80 h-80 bg-teal-450/10 rounded-full blur-[80px] pointer-events-none z-0" 
        />
        <motion.div 
          style={{ x: -parallaxOffset.x, y: -parallaxOffset.y }}
          className="absolute bottom-10 left-10 w-64 h-64 bg-pink-400/80 rounded-full blur-[100px] opacity-10 pointer-events-none z-0" 
        />

        <div className="max-w-7xl mx-auto px-6 md:px-10 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content column */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="px-3.5 py-1 bg-gradient-to-r from-teal-50 to-pink-50 border border-teal-200/50 rounded-full text-[10px] font-black text-teal-650 tracking-widest mb-6 uppercase flex items-center gap-2 shadow-sm animate-float"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-500 animate-spin-slow" />
                Your Psychological Core Catalyst
              </motion.div>

              {/* Dynamic typing heading */}
              <TypingHeading />

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2 }}
                className="text-sm sm:text-base md:text-lg text-slate-505 mt-6 max-w-2xl font-semibold leading-relaxed"
              >
                Supercharge your psychological drive. We couple high-cognitive AI intelligence with bulletproof habit managers to supply daily affirmations, routine hacks, and check-offs.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.3 }}
                className="mt-8"
              >
                <RippleButton
                  id="hero-get-motivation-btn"
                  onClick={() => {
                    const element = document.getElementById("quote-section");
                    element?.scrollIntoView({ behavior: "smooth" });
                    generateNewQuote();
                    triggerToast("Today's motivation unlocked!");
                  }}
                  className="px-7 py-4 bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-600 hover:from-teal-400 hover:to-purple-500 text-white font-black rounded-xl text-xs tracking-widest flex items-center gap-2.5 transition-transform hover:scale-105 active:scale-98 duration-150 shadow-lg shadow-teal-550/20 animate-pulse-ring border-none"
                >
                  Get Today's Motivation
                  <ArrowRight className="w-4 h-4 text-white shrink-0" />
                </RippleButton>
              </motion.div>
            </div>

            {/* Right Illustration Column - beautiful active SVG representing focus */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="lg:col-span-5 flex justify-center"
            >
              <div className="relative w-full max-w-sm aspect-square bg-gradient-to-br from-white to-slate-50/50 rounded-[32px] p-6 shadow-xl border border-white/80 backdrop-blur-md animate-float flex items-center justify-center">
                {/* Visual Glows on the container */}
                <div className="absolute top-4 right-4 w-12 h-12 bg-teal-400/20 rounded-full blur-xl" />
                <div className="absolute bottom-4 left-4 w-12 h-12 bg-pink-400/20 rounded-full blur-xl" />
                
                {/* Exquisite inline SVG illustration */}
                <svg className="w-full h-full max-w-[280px]" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Subtle Target gridlines */}
                  <circle cx="100" cy="100" r="85" stroke="rgba(20, 184, 166, 0.1)" strokeWidth="1" strokeDasharray="4 4" />
                  <circle cx="100" cy="100" r="65" stroke="rgba(168, 85, 247, 0.12)" strokeWidth="1" />
                  <line x1="100" y1="10" x2="100" y2="190" stroke="rgba(244, 63, 144, 0.08)" strokeWidth="1" />
                  <line x1="10" y1="100" x2="190" y2="100" stroke="rgba(244, 63, 144, 0.08)" strokeWidth="1" />

                  {/* Shifting Orbiting Particles */}
                  <motion.circle 
                    cx="100" 
                    cy="100" 
                    r="55" 
                    stroke="url(#orbitGradient)" 
                    strokeWidth="1.5" 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    style={{ transformOrigin: "center" }}
                  />
                  
                  {/* Glowing core targeting bubble */}
                  <g>
                    <motion.circle 
                      cx="100" 
                      cy="100" 
                      r="28" 
                      fill="url(#coreGradient)" 
                      animate={{ scale: [1, 1.12, 1] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    />
                    <circle cx="100" cy="100" r="14" fill="#ffffff" opacity="0.9" />
                    <circle cx="100" cy="100" r="6" fill="#0db49e" />
                  </g>

                  {/* Dynamic mind star sparkles */}
                  <motion.g
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <path d="M100 45 L102 49 L106 50 L102 51 L100 55 L98 51 L94 50 L98 49 Z" fill="#2dd4bf" />
                    <path d="M50 110 L51.5 113 L114.5 114 L51.5 115 L50 118 L48.5 115 L45.5 114 L48.5 113 Z" fill="#ec4899" />
                    <path d="M145 90 L146.5 93 L149.5 94 L146.5 95 L145 98 L143.5 95 L140.5 94 L143.5 93 Z" fill="#a855f7" />
                  </motion.g>

                  {/* Floating compass orbit arrow */}
                  <motion.g
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    style={{ transformOrigin: "center" }}
                  >
                    <polygon points="100,28 103,40 97,40" fill="#db2777" />
                    <polygon points="100,172 103,160 97,160" fill="#06b6d4" />
                  </motion.g>

                  {/* Gradient definitions */}
                  <defs>
                    <linearGradient id="orbitGradient" x1="0" y1="0" x2="200" y2="200">
                      <stop offset="0%" stopColor="#2dd4bf" />
                      <stop offset="30%" stopColor="#06b6d4" />
                      <stop offset="70%" stopColor="#a855f7" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                    <radialGradient id="coreGradient" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.8" />
                      <stop offset="60%" stopColor="#a855f7" stopOpacity="0.5" />
                      <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                </svg>

                {/* Focus text overlay indicator */}
                <div className="absolute bottom-5 bg-gradient-to-r from-teal-500 to-purple-500 text-white rounded-lg px-3 py-1 text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
                  <Target className="w-3 h-3 text-white" /> MIND FOCUS ALIGNED
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 4. MAIN BENTO GRID DASHBOARD */}
      <main className="max-w-7xl mx-auto px-6 md:px-10 py-16 space-y-12 relative z-10 w-full">
        
        {/* Bento Board Grid block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Left Side: Dynamic Quote Card (Pills & Quote) */}
          <div className="lg:col-span-8">
            <QuoteCard
              currentQuote={currentQuote}
              onGenerate={generateNewQuote}
              onFavorite={handleToggleFavorite}
              isFavorite={isCurrentQuoteFavorited}
              isLoading={quoteLoading}
              showToast={triggerToast}
            />
          </div>

          {/* Right Side Column: Goals Tracker & Affirmations */}
          <div className="lg:col-span-4 space-y-8">
            <div className="p-6 md:p-8 rounded-[32px] bg-white border border-slate-205/60 shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
              <GoalManager onGoalStatusChanged={handleGoalStatusChanged} showToast={triggerToast} />
            </div>

            <div className="p-6 md:p-8 rounded-[32px] bg-white border border-slate-205/60 shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
              <Affirmations />
            </div>
          </div>

        </div>

        {/* Tabbed Productivity Tips routine advisory */}
        <div className="p-6 md:p-8 rounded-[32px] bg-white border border-slate-205/60 shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
          <ProductivityTips onViewTip={handleViewedTip} />
        </div>

        {/* Dynamic bounce statistics dashboard */}
        <div className="p-6 md:p-8 rounded-[32px] bg-white border border-slate-205/60 shadow-xl relative overflow-hidden transition-all duration-300 hover:shadow-2xl">
          <Statistics stats={stats} />
        </div>

      </main>

      {/* 5. PREMIUM FOOTER AND ATTRIBUTION */}
      <footer className="bg-white/70 border-t border-slate-200/60 py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 md:grid-cols-4 gap-10">
          
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-400 to-purple-600 flex items-center justify-center text-white text-xs shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span className="font-display font-black text-sm tracking-tight text-slate-800">
                Daily Motivation
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Curating powerful psychological catalyst tools and actionable habit builders to keep your daily mental trajectory laser sharp.
            </p>
          </div>

          {/* Links grid info disclosures */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-slate-400 mb-4">
              Resources
            </h4>
            <ul className="space-y-3 text-xs font-semibold">
              <li>
                <button
                  id="footer-about-btn"
                  onClick={() => setActiveDialog("about")}
                  className="text-slate-600 hover:text-teal-600 cursor-pointer border-none bg-transparent p-0 transition-colors"
                >
                  About the App
                </button>
              </li>
              <li>
                <button
                  id="footer-contact-btn"
                  onClick={() => setActiveDialog("contact")}
                  className="text-slate-600 hover:text-teal-600 cursor-pointer border-none bg-transparent p-0 transition-colors"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  id="footer-privacy-btn"
                  onClick={() => setActiveDialog("privacy")}
                  className="text-slate-600 hover:text-teal-600 cursor-pointer border-none bg-transparent p-0 transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Motivation tags */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-slate-400 mb-4">
              Motivation Themes
            </h4>
            <div className="flex flex-wrap gap-2">
              {["Success", "Life", "Fitness", "Study"].map((cat) => (
                <span
                  id={`footer-tag-${cat.toLowerCase()}`}
                  key={cat}
                  className="px-2.5 py-1 text-[9px] font-black bg-slate-100 hover:bg-slate-200 border border-slate-200/50 rounded-md text-slate-605 uppercase tracking-wider select-none transition-colors"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>

          {/* Social connections */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-slate-400 mb-4">
              Social Connect
            </h4>
            <div className="flex items-center gap-2">
              <a
                id="social-github"
                href="#"
                className="p-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 hover:text-slate-800 transition-colors"
                title="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                id="social-twitter"
                href="#"
                className="p-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 hover:text-slate-800 transition-colors"
                title="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                id="social-instagram"
                href="#"
                className="p-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 hover:text-slate-800 transition-colors"
                title="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                id="social-linkedin"
                href="#"
                className="p-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-500 hover:text-slate-800 transition-colors"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
            <p className="text-[10px] text-slate-400 mt-4 leading-relaxed font-semibold">
              &copy; {new Date().getFullYear()} Daily Motivation. Empowering focus runs.
            </p>
          </div>

        </div>
      </footer>

      {/* 6. MODALS OVERLAY */}
      <FavoritesModal
        isOpen={isFavsOpen}
        onClose={() => setIsFavsOpen(false)}
        favorites={favorites}
        onRemove={handleRemoveFavorite}
        showToast={triggerToast}
      />

      {/* Light Glassmorphic Popups for About / Contact / Privacy */}
      <AnimatePresence>
        {activeDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              id="dialog-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveDialog(null)}
              className="absolute inset-0 bg-slate-900/35 backdrop-blur-md"
            />
            <motion.div
              id="dialog-container"
              initial={{ opacity: 0, scale: 0.95, y: 25 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 25 }}
              className="relative bg-white/95 backdrop-blur-xl rounded-[32px] border border-white/60 p-8 max-w-md w-full shadow-2xl z-10 text-xs md:text-sm"
            >
              <RippleButton
                id="close-dialog-btn"
                onClick={() => setActiveDialog(null)}
                className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer border-none"
              >
                ✕
              </RippleButton>

              {activeDialog === "about" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-teal-600 animate-float" />
                    <h3 className="font-display font-black text-lg text-slate-900">About the Application</h3>
                  </div>
                  <p className="text-slate-650 leading-relaxed font-semibold">
                    <strong>Daily Motivation</strong> is a custom engineered fullstack mindfulness coaching suite. We couple high-end cognitive AI wisdom loops with tactile habit mechanics to lock in daily trajectory milestones.
                  </p>
                  <p className="text-slate-650 leading-relaxed font-semibold">
                    By recording daily microchecks, absorbing curated affirmations, and checking routine advices, users systematic clear mental bottlenecks to unlock consistent momentum.
                  </p>
                </div>
              )}

              {activeDialog === "contact" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Mail className="w-5 h-5 text-purple-500 animate-float" />
                    <h3 className="font-display font-black text-lg text-slate-900">Contact Us</h3>
                  </div>
                  <p className="text-slate-650 leading-relaxed font-semibold">
                    Have optimization recommendations, custom curation models, or developer inquiries? We'll maintain zero latency with real replies.
                  </p>
                  <div className="space-y-3 mt-4 text-slate-700 font-bold">
                    <p className="flex items-center gap-2.5 font-mono text-xs"><Mail className="w-4 h-4 text-teal-500" /> support@dailymotivation.ai</p>
                    <p className="flex items-center gap-2.5 font-mono text-xs"><Phone className="w-4 h-4 text-teal-500" /> +1 (800) 555-MIND</p>
                  </div>
                </div>
              )}

              {activeDialog === "privacy" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-teal-600 animate-float" />
                    <h3 className="font-display font-black text-lg text-slate-900">Privacy Guarantee</h3>
                  </div>
                  <p className="text-slate-650 leading-relaxed font-semibold">
                    Your trackers, records, bookmarks, and streaks are hosted exclusively **locally inside your device sandbox (localStorage)**.
                  </p>
                  <p className="text-slate-650 leading-relaxed font-semibold">
                    We maintain zero database registers, trackers, or profiling trackers. AI queries are routed through state-minimized backend endpoints keeping your mindset coaching 100% private.
                  </p>
                </div>
              )}

              <RippleButton
                id="dialog-confirm-btn"
                onClick={() => setActiveDialog(null)}
                className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-purple-650 hover:from-teal-400 hover:to-purple-550 text-white font-black text-xs cursor-pointer shadow-md shadow-teal-500/15 border-none"
              >
                Acknowledge
              </RippleButton>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 7. REUSABLE LAYER TOAST LAYER OVERLAY */}
      <div id="toast-layer" className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              id={`toast-msg-${t.id}`}
              key={t.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              className="px-4.5 py-3.5 rounded-2xl bg-slate-900/95 text-white shadow-xl backdrop-blur-md border border-white/10 flex items-center gap-2.5 font-sans text-xs font-bold pointer-events-auto"
            >
              <div className="w-2 h-2 rounded-full bg-teal-400 animate-pulse shrink-0" />
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
