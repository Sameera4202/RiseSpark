import { useState, useEffect } from "react";
import { BookOpen, Briefcase, Flame, UserPlus, Sparkles, RefreshCw, Zap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Tip, TipCategory } from "../types";
import RippleButton from "./RippleButton";

interface ProductivityTipsProps {
  onViewTip: () => void;
}

const CATEGORIES: { id: TipCategory; label: string; icon: any; color: string; bgGlow: string; textClass: string }[] = [
  { 
    id: "Study", 
    label: "Study & Academics", 
    icon: BookOpen, 
    color: "from-teal-500 to-cyan-500", 
    bgGlow: "rgba(45, 212, 191, 0.08)",
    textClass: "text-teal-600"
  },
  { 
    id: "Work", 
    label: "Work & Career", 
    icon: Briefcase, 
    color: "from-cyan-500 to-purple-500", 
    bgGlow: "rgba(6, 182, 212, 0.08)",
    textClass: "text-cyan-600"
  },
  { 
    id: "Fitness", 
    label: "Physical Resilience", 
    icon: Flame, 
    color: "from-purple-500 to-pink-500", 
    bgGlow: "rgba(168, 85, 247, 0.08)",
    textClass: "text-purple-600"
  },
  { 
    id: "Personal Growth", 
    label: "Personal Growth", 
    icon: UserPlus, 
    color: "from-pink-500 to-teal-400", 
    bgGlow: "rgba(236, 72, 153, 0.08)",
    textClass: "text-pink-600"
  }
];

export default function ProductivityTips({ onViewTip }: ProductivityTipsProps) {
  const [activeCategory, setActiveCategory] = useState<TipCategory>("Study");
  const [tips, setTips] = useState<Tip[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const fetchTips = async (category: TipCategory) => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/tips?category=${encodeURIComponent(category)}`);
      if (res.ok) {
        const data = await res.json();
        setTips(data);
        onViewTip(); // Increment statistical counter
      } else {
        setError(true);
      }
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTips(activeCategory);
  }, [activeCategory]);

  return (
    <div className="w-full flex flex-col gap-6" id="tips-section">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-teal-600 uppercase tracking-widest text-[11px] font-black mb-1">
            RECOMMENDED ROUTINES
          </div>
          <h2 className="font-display font-black text-2xl text-slate-900 flex items-center gap-2">
            <Zap className="w-6 h-6 text-teal-500 animate-float" />
            Productivity Tips
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Actionable performance routines formulated specifically to maintain continuous high-agency focus.
          </p>
        </div>

        <RippleButton
          id="tips-reload-btn"
          onClick={() => fetchTips(activeCategory)}
          disabled={loading}
          className="self-start md:self-auto px-5 py-3 text-xs font-black uppercase tracking-widest rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-white shadow-md shadow-teal-500/20 flex items-center gap-1.5 transition-all duration-200 border-none shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Regenerate Advice
        </RippleButton>
      </div>

      {/* Category Selection Tabs - styled with premium cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {CATEGORIES.map((cat) => {
          const IconComponent = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              id={`tips-cat-btn-${cat.id.toLowerCase().replace(" ", "-")}`}
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`p-4 rounded-2xl flex items-center gap-3.5 text-left transition-all relative overflow-hidden cursor-pointer border ${
                isActive
                  ? "bg-white border-teal-400/60 shadow-md scale-102"
                  : "bg-slate-100/60 border-slate-200/50 hover:bg-slate-200/50 hover:scale-[1.01]"
              }`}
            >
              {/* Vibrant gradient active circle indicator */}
              <div className={`p-2.5 rounded-xl bg-gradient-to-tr ${cat.color} text-white shadow-sm flex items-center justify-center`}>
                <IconComponent className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className={`text-[9px] font-black leading-none uppercase tracking-widest ${isActive ? cat.textClass : "text-slate-400"}`}>
                  Track
                </p>
                <p className={`text-xs md:text-sm font-black tracking-tight mt-1 truncate ${isActive ? "text-slate-900" : "text-slate-705"}`}>
                  {cat.id}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Rendered Productivity Tips Cards with loading skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <AnimatePresence mode="wait">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                id={`tips-skeleton-${i}`}
                key={`skele-${i}`}
                className="p-6 rounded-[24px] bg-white border border-slate-200/60 shadow-sm flex flex-col gap-4"
              >
                <div className="h-4.5 w-2/3 bg-gradient-to-r from-teal-100/40 to-cyan-100/40 rounded-full animate-pulse" />
                <div className="space-y-2 mt-2">
                  <div className="h-3 w-5/6 bg-slate-200/50 rounded-full animate-pulse" />
                  <div className="h-3 w-full bg-slate-200/50 rounded-full animate-pulse" />
                  <div className="h-3 w-1/2 bg-slate-200/50 rounded-full animate-pulse" />
                </div>
              </div>
            ))
          ) : error ? (
            <div className="col-span-full py-12 text-center text-xs text-rose-500 font-bold">
              Could not fetch daily advice. Please verify connection.
            </div>
          ) : (
            tips.map((tip, idx) => {
              const catObj = CATEGORIES.find(c => c.id === activeCategory);
              const colorClass = catObj ? catObj.textClass : "text-teal-600";
              const gradientBorder = catObj ? catObj.color : "from-teal-500 to-cyan-500";
              const decorationColor = catObj ? catObj.bgGlow : "rgba(45, 212, 191, 0.05)";
              return (
                <motion.div
                  id={`tips-item-${idx}`}
                  key={`${tip.title}-${idx}`}
                  initial={{ opacity: 0, scale: 0.97, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: -15 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="relative overflow-hidden p-6 rounded-[24px] bg-white border border-slate-200/60 shadow-sm hover:shadow-xl hover:scale-[1.015] hover:border-teal-300 transition-all flex flex-col justify-between group"
                >
                  {/* Decorative faint glow */}
                  <div 
                    className="absolute top-0 right-0 w-20 h-20 rounded-bl-full transition-all duration-300 group-hover:scale-125" 
                    style={{ backgroundColor: decorationColor }}
                  />
                  
                  <div>
                    <div className={`text-[10px] font-black ${colorClass} uppercase tracking-widest mb-2.5`}>
                      {activeCategory} ROUTINE
                    </div>
                    <h4 className="font-display font-black text-base text-slate-900 pr-2 leading-tight group-hover:text-indigo-650 transition-colors">
                      {tip.title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed mt-3.5 font-medium">
                      {tip.content}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between text-[10px] text-slate-400 font-bold border-t border-slate-100 pt-3.5">
                    <span>METHODOLOGY</span>
                    {tip.isAi ? (
                      <span className="text-teal-600 flex items-center gap-1 font-extrabold uppercase tracking-wider">
                        <Sparkles className="w-3 h-3 text-cyan-500 animate-spin-slow" /> AI SYNTHESIZED
                      </span>
                    ) : (
                      <span className="uppercase tracking-widest">PRO STRATEGY</span>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
