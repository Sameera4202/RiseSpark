import { useState, useEffect } from "react";
import { Smile, Sparkles, RefreshCw, Star } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Affirmation } from "../types";
import RippleButton from "./RippleButton";

export default function Affirmations() {
  const [affirmations, setAffirmations] = useState<Affirmation[]>([]);
  const [loading, setLoading] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const fetchAffirmations = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/affirmation");
      if (res.ok) {
        const data = await res.json();
        setAffirmations(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAffirmations();
  }, []);

  return (
    <div className="w-full h-full flex flex-col gap-6" id="affirmations-section">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-pink-600 uppercase tracking-widest text-[11px] font-black mb-1">
            Empowerment Statements
          </div>
          <h2 className="font-display font-black text-2xl text-slate-900 flex items-center gap-2">
            <Smile className="w-6 h-6 text-pink-500 animate-float" />
            Affirmations
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Absorb empowering first-person declarations daily to reframe your subconscious motivation.
          </p>
        </div>

        <RippleButton
          id="affirmations-reload-btn"
          onClick={fetchAffirmations}
          disabled={loading}
          className="p-3 bg-slate-100 hover:bg-slate-200/80 text-slate-600 rounded-full border border-slate-200/80 transition-all cursor-pointer shadow-sm active:scale-90"
          title="Refresh affirmations"
        >
          <RefreshCw className={`w-4 h-4 text-pink-500 ${loading ? "animate-spin" : ""}`} />
        </RippleButton>
      </div>

      <div className="flex-1 flex flex-col gap-3.5 justify-center">
        <AnimatePresence mode="wait">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                id={`affirmation-skeleton-${i}`}
                key={`aff-skele-${i}`}
                className="w-full h-12 bg-gradient-to-r from-pink-100/30 via-purple-100/40 to-teal-100/30 border border-transparent rounded-2xl animate-pulse"
              />
            ))
          ) : (
            affirmations.map((aff, idx) => {
              const isActiveHover = hoveredIdx === idx;
              return (
                <motion.div
                  id={`affirmation-item-${idx}`}
                  key={`${aff.text}-${idx}`}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="group relative px-4 py-3.5 rounded-2xl bg-white/70 border border-slate-200/50 shadow-sm hover:border-pink-300 hover:shadow-md flex items-center gap-3.5 transition-all cursor-default"
                >
                  {/* Glowing background bubble behind active item */}
                  <div className="absolute inset-x-0 inset-y-0 bg-linear-to-r from-pink-500/3 via-purple-500/2 to-teal-500/2 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Custom pulsing/rotating star */}
                  <div className="relative z-10">
                    <Star
                      className={`w-4 h-4 transition-all duration-300 ${
                        isActiveHover
                          ? "text-pink-500 fill-pink-500 rotate-45 scale-125"
                          : "text-slate-350"
                      }`}
                    />
                    {isActiveHover && (
                      <span className="absolute inset-0 bg-pink-400/30 rounded-full blur-xs scale-150 animate-ping" />
                    )}
                  </div>

                  <p className="text-xs md:text-sm font-semibold text-slate-800 transition-colors group-hover:text-slate-900 z-10 leading-relaxed pr-2">
                    {aff.text}
                  </p>

                  {/* AI Tag indicator */}
                  {aff.isAi && (
                    <span className="ml-auto relative z-10 opacity-0 group-hover:opacity-100 text-[8px] font-black text-pink-600 bg-pink-50 px-2 py-0.5 rounded-md border border-pink-100 flex items-center gap-0.5 transition-all duration-300 uppercase tracking-widest shrink-0">
                      <Sparkles className="w-2.5 h-2.5 text-pink-500 animate-pulse" /> SPEC
                    </span>
                  )}
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
