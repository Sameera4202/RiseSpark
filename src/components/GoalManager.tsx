import React, { useState, useEffect } from "react";
import { Plus, Trash2, ListTodo, Award, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { Goal } from "../types";
import RippleButton from "./RippleButton";

interface GoalManagerProps {
  onGoalStatusChanged: (isCompleted: boolean) => void;
  showToast: (msg: string) => void;
}

export default function GoalManager({ onGoalStatusChanged, showToast }: GoalManagerProps) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [inputVal, setInputVal] = useState("");

  // Load from LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("daily_goals");
      if (stored) {
        setGoals(JSON.parse(stored));
      } else {
        // Initial setup samples
        const initial: Goal[] = [
          { id: "1", text: "Read 10 pages of a mindfulness handbook", completed: false, createdAt: new Date().toISOString() },
          { id: "2", text: "Inhale fresh air & meditate for 5 minutes", completed: true, createdAt: new Date().toISOString() },
          { id: "3", text: "Map out the top strategy priority for today", completed: false, createdAt: new Date().toISOString() }
        ];
        setGoals(initial);
        localStorage.setItem("daily_goals", JSON.stringify(initial));
      }
    } catch (e) {
      console.error("Goals storage read error:", e);
    }
  }, []);

  // Sync to LocalStorage
  const saveGoalsState = (items: Goal[]) => {
    setGoals(items);
    try {
      localStorage.setItem("daily_goals", JSON.stringify(items));
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const newGoal: Goal = {
      id: Date.now().toString(),
      text: inputVal.trim(),
      completed: false,
      createdAt: new Date().toISOString()
    };

    const updated = [newGoal, ...goals];
    saveGoalsState(updated);
    setInputVal("");
    showToast("New focus goal locked in! 🎯");
  };

  const handleToggle = (id: string) => {
    const updated = goals.map((g) => {
      if (g.id === id) {
        const nextCompleted = !g.completed;
        onGoalStatusChanged(nextCompleted);
        
        // Trigger outstanding canvas confetti on goal completion!
        if (nextCompleted) {
          confetti({
            particleCount: 120,
            spread: 75,
            origin: { y: 0.75 },
            colors: ["#2dd4bf", "#06b6d4", "#a855f7", "#ec4899"] // matching teal, cyan, purple, pink
          });
          showToast("Milestone cleared! Awesome! 🎉");
        } else {
          showToast("Milestone reactivated.");
        }
        return { ...g, completed: nextCompleted };
      }
      return g;
    });
    saveGoalsState(updated);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const target = goals.find(g => g.id === id);
    const updated = goals.filter((g) => g.id !== id);
    saveGoalsState(updated);
    if (target?.completed) {
      onGoalStatusChanged(false);
    }
    showToast("Milestone removed.");
  };

  const total = goals.length;
  const completedCount = goals.filter((g) => g.completed).length;
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  return (
    <div className="w-full flex flex-col h-full gap-5 animate-slide-up" id="goals-section">
      <div>
        <div className="text-teal-600 uppercase tracking-widest text-[11px] font-black mb-1">
          STRATEGIC PROGRESS
        </div>
        <h2 className="font-display font-black text-2xl text-slate-900 flex items-center gap-2">
          <ListTodo className="w-6 h-6 text-teal-500 animate-float" />
          Focus Tracker
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Define bite-sized daily milestones and conquer them systematically. Completing a task ignites a burst of celebration!
        </p>
      </div>

      {/* Progress Card - colorful gradient glows */}
      <div className="p-4 rounded-2xl bg-slate-100/60 border border-slate-200/50">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5 uppercase tracking-wider">
            <Award className="w-4 h-4 text-pink-500 animate-pulse" />
            Milestones Cleared
          </span>
          <span className="text-xs font-black text-teal-600">
            {completedCount}/{total} ({percent}%)
          </span>
        </div>
        
        {/* ProgressBar container */}
        <div className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden p-0.5">
          <motion.div
            id="goals-progressbar"
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ type: "spring", stiffness: 100, damping: 18 }}
            className="h-full bg-gradient-to-r from-teal-400 via-cyan-400 to-purple-500 rounded-full shadow-[0_0_12px_rgba(45,212,191,0.55)]"
          />
        </div>
      </div>

      {/* Form input */}
      <form onSubmit={handleCreate} className="flex gap-2.5">
        <input
          id="new-goal-text-input"
          type="text"
          placeholder="I will structure my task today with..."
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          className="flex-1 text-xs px-4 py-3.5 rounded-xl border border-slate-200 bg-white/50 focus:outline-none focus:ring-2 focus:ring-teal-400/20 text-slate-800 placeholder-slate-400"
        />
        <RippleButton
          id="add-goal-btn"
          type="submit"
          className="p-3.5 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-white font-medium flex items-center justify-center transition-all shadow-md shadow-teal-500/20 hover:scale-[1.08] active:scale-95 duration-150 border-none shrink-0"
        >
          <Plus className="w-5 h-5" />
        </RippleButton>
      </form>

      {/* Checklist list */}
      <div className="flex-1 overflow-y-auto max-h-[300px] pr-1 space-y-2.5 no-scrollbar">
        <AnimatePresence initial={false}>
          {goals.map((g) => (
            <motion.div
              id={`goal-row-${g.id}`}
              key={g.id}
              initial={{ opacity: 0, scale: 0.96, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleToggle(g.id)}
              className={`p-3.5 rounded-2xl border flex items-center justify-between gap-4 transition-all duration-200 group cursor-pointer ${
                g.completed
                  ? "bg-teal-50/10 border-teal-200/50 opacity-60 scale-98"
                  : "bg-white/80 border-slate-200/60 hover:border-teal-400 hover:shadow-md hover:scale-[1.015]"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="shrink-0 transition-transform active:scale-90 duration-100">
                  {g.completed ? (
                    <span className="w-5 h-5 border border-teal-500 rounded-md flex items-center justify-center bg-teal-500/10 scale-105 transition-transform">
                      <svg className="w-3.5 h-3.5 text-teal-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/>
                      </svg>
                    </span>
                  ) : (
                    <div className="w-5 h-5 border-2 border-slate-300 rounded-md group-hover:border-teal-450 transition-colors" />
                  )}
                </div>
                <span
                  className={`text-slate-800 transition-all select-none text-xs md:text-sm ${
                    g.completed 
                      ? "line-through text-slate-400 font-normal italic" 
                      : "font-semibold text-slate-750"
                  }`}
                >
                  {g.text}
                </span>
              </div>

              <button
                id={`delete-goal-btn-${g.id}`}
                onClick={(e) => handleDelete(g.id, e)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all cursor-pointer shrink-0 border-none"
                title="Remove milestone"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
          {goals.length === 0 && (
            <div className="text-center py-12 flex flex-col items-center justify-center text-slate-400">
              <Sparkles className="w-9 h-9 opacity-50 mb-3 text-teal-500 animate-spin-slow" />
              <p className="text-xs font-black uppercase tracking-widest text-slate-500">No Milestones Outlined</p>
              <p className="text-[10px] text-slate-405 mt-1">Formulate custom milestones to navigate your day with precision.</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
