import { useState, useRef } from "react";
import { Copy, Share2, Heart, Download, RefreshCw, Sparkles, Search, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Quote } from "../types";
import RippleButton from "./RippleButton";

interface QuoteCardProps {
  currentQuote: Quote;
  onGenerate: (category?: string) => void;
  onFavorite: (quote: Quote) => void;
  isFavorite: boolean;
  isLoading: boolean;
  showToast: (msg: string) => void;
}

const CATEGORIES = ["Success", "Study", "Life", "Fitness", "Self-Confidence"];

// Helper to return beautiful gradient pills based on category name
const getCategoryGradient = (cat: string) => {
  switch (cat) {
    case "General":
      return "from-teal-500 to-cyan-500 shadow-cyan-500/25";
    case "Success":
      return "from-cyan-500 to-purple-500 shadow-purple-500/25";
    case "Study":
      return "from-purple-500 to-pink-500 shadow-pink-500/25";
    case "Life":
      return "from-pink-500 to-teal-500 shadow-teal-500/25";
    case "Fitness":
      return "from-teal-500 to-purple-500 shadow-purple-500/25";
    case "Self-Confidence":
      return "from-purple-500 to-pink-500 shadow-pink-500/25";
    default:
      return "from-teal-500 to-cyan-500 shadow-cyan-500/25";
  }
};

export default function QuoteCard({
  currentQuote,
  onGenerate,
  onFavorite,
  isFavorite,
  isLoading,
  showToast
}: QuoteCardProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("General");
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const formattedText = `"${currentQuote.text}" — ${currentQuote.author} (${currentQuote.category})`;
    navigator.clipboard.writeText(formattedText);
    setCopied(true);
    showToast("Quote copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const shareData = {
      title: "Daily Motivation",
      text: `"${currentQuote.text}" — ${currentQuote.author}`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        showToast("Quote shared successfully!");
      } else {
        await navigator.clipboard.writeText(`"${currentQuote.text}" — ${currentQuote.author}\nShared from: ${window.location.href}`);
        showToast("Link and quote copied for sharing!");
      }
    } catch (err) {
      // User cancelled
    }
  };

  const handleDownloadImage = () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 675;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // 1. Draw rich gradient using brand teal/cyan/purple/pink colorway
      const gradient = ctx.createLinearGradient(0, 0, 1200, 675);
      gradient.addColorStop(0, "#0d9488"); // Teal
      gradient.addColorStop(0.3, "#0891b2"); // Cyan
      gradient.addColorStop(0.7, "#7c3aed"); // Purple
      gradient.addColorStop(1, "#db2777"); // Pink
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1200, 675);

      // 2. Deco transparent rings
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
      ctx.beginPath();
      ctx.arc(150, 150, 320, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(1050, 520, 380, 0, Math.PI * 2);
      ctx.fill();

      // Ambient shade overlay
      ctx.fillStyle = "rgba(15, 23, 42, 0.15)";
      ctx.fillRect(0, 0, 1200, 675);

      // Glassmorphic board in center
      ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.roundRect(100, 100, 1000, 475, 32);
      ctx.fill();
      ctx.stroke();

      // Double Quotes Icon (Left corner)
      ctx.font = '800 160px "Space Grotesk", sans-serif';
      ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
      ctx.textAlign = "left";
      ctx.fillText("“", 140, 240);

      // Quote Text Wrapping Helper
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      
      const text = `"${currentQuote.text}"`;
      let fontSize = 44;
      
      if (text.length > 150) fontSize = 34;
      else if (text.length > 250) fontSize = 26;

      ctx.font = `italic 500 ${fontSize}px "Inter", sans-serif`;

      const words = text.split(" ");
      const lines = [];
      let currentLine = "";
      const maxWidth = 800;

      for (let i = 0; i < words.length; i++) {
        const testLine = currentLine + words[i] + " ";
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && i > 0) {
          lines.push(currentLine);
          currentLine = words[i] + " ";
        } else {
          currentLine = testLine;
        }
      }
      lines.push(currentLine);

      // Center quote lines vertically
      const totalTextHeight = lines.length * (fontSize + 16);
      let startY = 320 - totalTextHeight / 2;

      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i].trim(), 600, startY);
        startY += fontSize + 16;
      }

      // Draw Author
      ctx.font = '600 26px "Space Grotesk", sans-serif';
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.fillText(`— ${currentQuote.author}`, 600, startY + 36);

      // Draw Category stamp
      ctx.font = '700 16px "Space Grotesk", sans-serif';
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.fillText(currentQuote.category?.toUpperCase() || "LIFE", 600, 520);

      // Watermark
      ctx.textAlign = "right";
      ctx.font = '600 16px "Space Grotesk", sans-serif';
      ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
      ctx.fillText("DAILY MOTIVATION APP", 1050, 545);

      // Download
      const link = document.createElement("a");
      link.download = `daily-motivation-${currentQuote.category || "quote"}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("Quote download completed!");
    } catch (e) {
      console.error("Image render issue:", e);
      showToast("Could not download card image. Try again.");
    }
  };

  const filteredCategories = CATEGORIES.filter(cat => 
    cat.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-6" id="quote-section">
      {/* Search and Category filter rail - Premium glass layout with hover states */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-[28px] bg-white/70 border border-white/50 shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-2.5 px-3 py-1.5 bg-slate-100/50 rounded-2xl border border-slate-200/20 w-full md:w-64 max-w-full focus-within:border-teal-400 transition-all duration-350">
          <Search className="w-4 h-4 text-teal-500 shrink-0" />
          <input
            id="quote-search-input"
            type="text"
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-xs bg-transparent border-0 ring-0 focus:ring-0 outline-none text-slate-800 placeholder-slate-400 w-full"
          />
        </div>
        
        {/* Categories Pills */}
        <div className="flex flex-wrap items-center gap-2 overflow-x-auto max-w-full no-scrollbar pb-1 md:pb-0">
          <button
            id="cat-pill-general"
            onClick={() => { setSelectedCategory("General"); onGenerate("General"); }}
            className={`px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-300 transform active:scale-95 cursor-pointer ${
              selectedCategory === "General"
                ? "bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-500/25 scale-105"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 border border-slate-200/30"
            }`}
          >
            All Themes
          </button>
          {filteredCategories.map((cat) => {
            const isActive = selectedCategory === cat;
            const gradClass = getCategoryGradient(cat);
            return (
              <button
                id={`cat-pill-${cat.toLowerCase().replace(" ", "-")}`}
                key={cat}
                onClick={() => { setSelectedCategory(cat); onGenerate(cat); }}
                className={`px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-300 transform active:scale-95 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? `bg-gradient-to-r ${gradClass} text-white shadow-md scale-105`
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 border border-slate-200/30"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Styled Quote Card - Frosted, white elegant floating glass-card layout */}
      <div className="glass-card relative overflow-hidden rounded-[32px] p-8 md:p-12 shadow-2xl transition-all duration-300 hover:scale-[1.005] group">
        
        {/* Decorative subtle visual meshes in the background of the card */}
        <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-teal-300/10 rounded-full blur-[80px] pointer-events-none group-hover:translate-x-3 duration-1000" />
        <div className="absolute bottom-[-50px] left-[-50px] w-64 h-64 bg-purple-300/10 rounded-full blur-[80px] pointer-events-none group-hover:-translate-x-3 duration-1000" />

        {/* Big Rotating Quote Background Marks - fulfilling requested rotating quotes mark */}
        <div className="absolute top-2 left-6 text-slate-200/40 text-8xl md:text-9xl font-display font-extrabold select-none pointer-events-none transition-transform duration-1000 group-hover:rotate-12">
          “
        </div>
        <div className="absolute bottom-12 right-6 text-slate-200/40 text-8xl md:text-9xl font-display font-extrabold select-none pointer-events-none transition-transform duration-1000 group-hover:-rotate-12">
          ”
        </div>

        {/* Card Header Status with Teal and pink gradient */}
        <div className="relative flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
            <div className="text-teal-600 uppercase tracking-widest text-[11px] font-black">
              DAILY CURATION • {currentQuote.category || selectedCategory}
            </div>
          </div>
          {currentQuote.isAi && (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-pink-500/10 to-purple-500/10 border border-pink-500/20 text-[10px] font-bold tracking-widest text-pink-600 rounded-full uppercase animate-pulse">
              <Sparkles className="w-3 h-3 text-pink-500" />
              AI Synthesized
            </span>
          )}
        </div>

        {/* Quote text wrapped in slide-up visual layout anim */}
        <div className="relative min-h-[140px] flex flex-col justify-center mb-8 text-center items-center z-10">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading-skeleton"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex flex-col gap-4 py-8 w-full max-w-xl"
              >
                <div className="h-4 w-5/6 bg-gradient-to-r from-teal-200/40 via-purple-200/45 to-pink-200/40 rounded-full animate-pulse mx-auto" />
                <div className="h-4 w-full bg-gradient-to-r from-teal-200/40 via-purple-200/45 to-pink-200/40 rounded-full animate-pulse mx-auto" stroke-dashoffset="10%" />
                <div className="h-3 w-1/4 mt-4 bg-slate-200/70 rounded-full animate-pulse mx-auto" />
              </motion.div>
            ) : (
              <motion.div
                key={currentQuote.text}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
                className="flex flex-col items-center"
              >
                <blockquote className="text-xl md:text-3xl font-serif font-semibold italic text-slate-800 leading-relaxed max-w-2xl">
                  “{currentQuote.text}”
                </blockquote>
                <cite className="mt-6 block text-teal-650 font-display font-bold not-italic tracking-wide text-sm md:text-base">
                  — {currentQuote.author || "Anonymous"}
                </cite>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Micro-interaction controls panel */}
        <div className="relative pt-6 border-t border-slate-200/50 flex flex-col sm:flex-row items-center justify-between gap-4 z-10">
          <div className="flex items-center w-full sm:w-auto">
            <RippleButton
              id="quote-regenerate-btn"
              onClick={() => onGenerate(selectedCategory)}
              disabled={isLoading}
              className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-teal-500 via-cyan-500 to-purple-500 hover:from-teal-400 hover:to-purple-400 text-white font-black rounded-xl text-xs tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 stroke-none border-none animate-pulse-ring"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : "group-hover:rotate-180 duration-500"}`} />
              NEW INSPIRATION
            </RippleButton>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Copy Button */}
            <RippleButton
              id="quote-copy-btn"
              onClick={handleCopy}
              className="p-3 bg-slate-100 hover:bg-slate-200/80 text-slate-600 rounded-full border border-slate-200/50 transition-all hover:scale-110 active:scale-90"
              title="Copy quote string"
            >
              {copied ? <Check className="w-4 h-4 text-teal-600" /> : <Copy className="w-4 h-4 text-slate-600" />}
            </RippleButton>

            {/* Favorite Button */}
            <RippleButton
              id="quote-favorite-btn"
              onClick={() => onFavorite(currentQuote)}
              className="p-3 bg-slate-100 hover:bg-slate-200/80 rounded-full border border-slate-200/50 transition-all hover:scale-110 active:scale-90"
              title={isFavorite ? "Remove bookmarks" : "Save bookmark"}
            >
              <Heart
                className={`w-4 h-4 transition-all duration-300 ${
                  isFavorite 
                    ? "fill-rose-500 text-rose-500 scale-125 animate-bounce" 
                    : "text-slate-500 hover:text-rose-500"
                }`}
              />
            </RippleButton>

            {/* Share action */}
            <RippleButton
              id="quote-share-btn"
              onClick={handleShare}
              className="p-3 bg-slate-100 hover:bg-slate-200/80 text-slate-600 rounded-full border border-slate-200/50 transition-all hover:scale-110 active:scale-90"
              title="Share Quote"
            >
              <Share2 className="w-4 h-4 text-slate-600" />
            </RippleButton>

            {/* Download as Canvas PNG */}
            <RippleButton
              id="quote-download-btn"
              onClick={handleDownloadImage}
              className="p-3 bg-slate-100 hover:bg-slate-205/80 text-slate-600 rounded-full border border-slate-200/50 transition-all hover:scale-110 active:scale-90"
              title="Download Quote Card Image"
            >
              <Download className="w-4 h-4 text-slate-600" />
            </RippleButton>
          </div>
        </div>
      </div>
    </div>
  );
}
