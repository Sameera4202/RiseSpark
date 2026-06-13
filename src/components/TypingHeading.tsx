import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const PHRASES = [
  "Inspiration.",
  "Laser Focus.",
  "Tectonic Momentum.",
  "Unshakable Wisdom.",
  "Daily Empowerment."
];

export default function TypingHeading() {
  const [currentPhraseIdx, setCurrentPhraseIdx] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(100);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    const fullText = PHRASES[currentPhraseIdx];

    const tick = () => {
      if (!isDeleting) {
        // Typing
        setCurrentText(fullText.substring(0, currentText.length + 1));
        setTypingSpeed(80 + Math.random() * 40); // natural speed variations

        if (currentText === fullText) {
          // Pause before deleting
          timer = setTimeout(() => setIsDeleting(true), 1800);
          return;
        }
      } else {
        // Deleting
        setCurrentText(fullText.substring(0, currentText.length - 1));
        setTypingSpeed(40);

        if (currentText === "") {
          setIsDeleting(false);
          setCurrentPhraseIdx((prev) => (prev + 1) % PHRASES.length);
          setTypingSpeed(150); // Pause before starting next word
          return;
        }
      }

      timer = setTimeout(tick, typingSpeed);
    };

    timer = setTimeout(tick, typingSpeed);
    return () => clearTimeout(timer);
  }, [currentText, isDeleting, currentPhraseIdx, typingSpeed]);

  // Determine gradient color based on current index for premium variation
  const getGradientClass = (idx: number) => {
    const gradients = [
      "from-teal-500 via-cyan-500 to-purple-600",
      "from-cyan-500 via-purple-500 to-pink-500",
      "from-purple-500 via-pink-500 to-teal-400",
      "from-pink-500 via-teal-400 to-cyan-500",
      "from-teal-400 via-cyan-500 to-pink-500"
    ];
    return gradients[idx % gradients.length];
  };

  return (
    <h2 className="font-display font-extrabold text-4xl sm:text-5xl md:text-6.5xl tracking-tight text-slate-900 leading-tight max-w-4xl text-center">
      Start Every Day with <br className="hidden sm:inline" />
      <span className={`block sm:inline bg-clip-text text-transparent bg-gradient-to-r ${getGradientClass(currentPhraseIdx)} transition-all duration-300`}>
        {currentText}
      </span>
      <span className="inline-block w-1.5 h-10 sm:h-12 bg-purple-500 ml-1.5 animate-pulse rounded-full align-middle outline-none border-none" />
    </h2>
  );
}
