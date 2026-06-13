import { useState } from "react";
import { X, Heart, Copy, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Quote } from "../types";
import RippleButton from "./RippleButton";

interface FavoritesModalProps {
  isOpen: boolean;
  onClose: () => void;
  favorites: Quote[];
  onRemove: (quote: Quote) => void;
  showToast: (msg: string) => void;
}

export default function FavoritesModal({
  isOpen,
  onClose,
  favorites,
  onRemove,
  showToast
}: FavoritesModalProps) {
  const [filterText, setFilterText] = useState("");

  const filtered = favorites.filter(q => 
    q.text.toLowerCase().includes(filterText.toLowerCase()) || 
    q.author.toLowerCase().includes(filterText.toLowerCase()) ||
    q.category.toLowerCase().includes(filterText.toLowerCase())
  );

  const handleCopy = (q: Quote) => {
    navigator.clipboard.writeText(`"${q.text}" — ${q.author}`);
    showToast("Quote copied! 📋");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            id="fav-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/35 backdrop-blur-md"
          />

          {/* Dialog Container */}
          <motion.div
            id="fav-modal-content"
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-[32px] bg-white/95 backdrop-blur-xl border border-white/60 shadow-2xl overflow-hidden z-10"
          >
            {/* Header with vibrant pink pulse */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Heart className="w-5 h-5 text-pink-500 fill-pink-500 animate-pulse" />
                <h3 className="font-display font-black text-lg text-slate-900 uppercase tracking-tight">
                  Bookmarked Wisdom ({favorites.length})
                </h3>
              </div>
              <RippleButton
                id="close-favs-btn"
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100/80 text-slate-500 hover:text-slate-800 transition-colors border-none"
              >
                <X className="w-4 h-4" />
              </RippleButton>
            </div>

            {/* Inner action search */}
            {favorites.length > 0 && (
              <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-100">
                <input
                  id="fav-filter-search"
                  type="text"
                  placeholder="Filter key phrase or category..."
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  className="w-full text-xs px-4 py-3 rounded-xl bg-white border border-slate-250/50 focus:outline-none focus:ring-2 focus:ring-teal-450/20 text-slate-700 placeholder-slate-400"
                />
              </div>
            )}

            {/* List Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 max-h-[50vh] no-scrollbar">
              {favorites.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Heart className="w-14 h-14 text-slate-200 mb-4 animate-bounce" />
                  <p className="text-sm font-black text-slate-500 uppercase tracking-widest text-xs">
                    No bookmarks customized yet
                  </p>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed max-w-xs">
                    Click the bookmarks heart icon next to any daily inspiration card to assemble your personal high-agency mindset cache.
                  </p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-12 text-xs font-semibold text-slate-400">
                  No matching bookmarks discovered for "{filterText}"
                </div>
              ) : (
                filtered.map((item, idx) => (
                  <div
                    key={`${item.text}-${idx}`}
                    className="p-5 rounded-2xl bg-slate-50/50 border border-slate-200/50 flex flex-col gap-3.5 group relative overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:bg-white hover:border-teal-350 hover:shadow-md"
                  >
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-teal-400 via-cyan-400 to-purple-500" />
                    
                    <p className="text-sm font-semibold text-slate-800 leading-relaxed italic pl-2">
                      “{item.text}”
                    </p>
                    <div className="flex items-center justify-between border-t border-slate-200/50 pt-2.5 text-xs pl-2">
                      <span className="font-bold text-slate-500">
                        — {item.author || "Unknown"}
                      </span>
                      <div className="flex items-center gap-1.5 opacity-85 group-hover:opacity-100 transition-opacity">
                        <span className="px-2.5 py-0.5 bg-gradient-to-r from-teal-500/10 to-purple-500/10 text-[9px] rounded-md font-black text-teal-650 uppercase tracking-wider">
                          {item.category}
                        </span>
                        
                        <RippleButton
                          id={`fav-copy-btn-${idx}`}
                          onClick={() => handleCopy(item)}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors border-none"
                          title="Copy text"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </RippleButton>
                        
                        <RippleButton
                          id={`fav-remove-btn-${idx}`}
                          onClick={() => {
                            onRemove(item);
                            showToast("Deleted bookmark");
                          }}
                          className="p-1.5 rounded-md hover:bg-rose-500/10 text-slate-450 hover:text-rose-500 transition-colors border-none"
                          title="Remove bookmark"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </RippleButton>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer banner */}
            <div className="p-4 bg-slate-100 text-[11px] text-slate-500 text-center font-bold tracking-tight border-t border-slate-200/55">
              Your bookmarks are stored locally and will synchronize session to session.
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
