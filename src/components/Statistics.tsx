import { useEffect, useRef, useState } from "react";
import { Activity, Quote, Lightbulb, CheckCircle2, Flame } from "lucide-react";
import { motion, useAnimation } from "motion/react";
import { DashboardStats } from "../types";

interface StatisticsProps {
  stats: DashboardStats;
}

// Stateful bouncing individual card sub-component to observe values
function StatCard({ 
  id, 
  label, 
  value, 
  desc, 
  icon: Icon, 
  color, 
  bg, 
  idx 
}: { 
  id: string; 
  label: string; 
  value: any; 
  desc: string; 
  icon: any; 
  color: string; 
  bg: string; 
  idx: number 
}) {
  const controls = useAnimation();
  const isFirstMount = useRef(true);

  // Trigger bounce animation when value shifts
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    controls.start({
      scale: [1, 1.15, 0.98, 1.05, 1],
      y: [0, -6, 2, -1, 0],
      transition: { duration: 0.6, ease: "easeOut" }
    });
  }, [value, controls]);

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03, y: -4 }}
      transition={{ duration: 0.3, delay: idx * 0.05 }}
      className={`p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm flex flex-col justify-between hover:shadow-lg hover:border-teal-300 transition-all duration-300 group`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {label}
        </span>
        <div className={`p-1.5 rounded-lg ${bg} transition-transform group-hover:rotate-12`}>
          <Icon className={`w-4 h-4 ${color}`} />
        </div>
      </div>
      <div className="mt-4">
        {/* Animated bounce state */}
        <motion.div 
          id={`${id}-val`} 
          animate={controls}
          className="text-2xl md:text-3.5xl font-display font-black text-slate-900 leading-none"
        >
          {value}
        </motion.div>
        <p className="text-[10px] text-slate-500 mt-2.5 leading-tight font-medium">
          {desc}
        </p>
      </div>
    </motion.div>
  );
}

export default function Statistics({ stats }: StatisticsProps) {
  const cards = [
    {
      id: "stat-quotes",
      label: "Quotes Loaded",
      value: stats.quotesGenerated,
      desc: "Uplifting philosophies synthesized",
      icon: Quote,
      color: "text-cyan-500",
      bg: "bg-cyan-50"
    },
    {
      id: "stat-tips",
      label: "Advice Viewed",
      value: stats.tipsViewed,
      desc: "Tactical performance hacks absorbed",
      icon: Lightbulb,
      color: "text-purple-500",
      bg: "bg-purple-50"
    },
    {
      id: "stat-goals",
      label: "Milestones Cleared",
      value: stats.goalsCompleted,
      desc: "Strategic daily focus runs tracked",
      icon: CheckCircle2,
      color: "text-teal-500",
      bg: "bg-teal-50"
    },
    {
      id: "stat-streak",
      label: "Daily Momentum",
      value: `${stats.streakDays} ${stats.streakDays === 1 ? "Day" : "Days"}`,
      desc: "Consecutive active routine streak",
      icon: Flame,
      color: "text-pink-500",
      bg: "bg-pink-50"
    }
  ];

  return (
    <div className="w-full flex flex-col gap-5" id="statistics-section">
      <div>
        <div className="text-teal-600 uppercase tracking-widest text-[11px] font-black mb-1">
          MOMENTUM INDEX
        </div>
        <h2 className="font-display font-black text-2xl text-slate-900 flex items-center gap-2">
          <Activity className="w-6 h-6 text-teal-500 animate-float" />
          Metrics & Momentum
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Observe your psychological micro-wins in real time. Consistently updating routines primes cognitive determination.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, idx) => (
          <StatCard
            key={card.id}
            id={card.id}
            label={card.label}
            value={card.value}
            desc={card.desc}
            icon={card.icon}
            color={card.color}
            bg={card.bg}
            idx={idx}
          />
        ))}
      </div>
    </div>
  );
}
