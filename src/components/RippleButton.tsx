import React, { useState, useLayoutEffect } from "react";

interface Ripple {
  id: string;
  x: number;
  y: number;
  size: number;
}

interface RippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export default function RippleButton({
  children,
  className = "",
  onClick,
  id,
  ...props
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    
    // Calculate size of ripple (needs to cover the largest diagonal of the button)
    const size = Math.max(rect.width, rect.height) * 2;
    
    // Position relative to button
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    const newRipple: Ripple = {
      id: `${Date.now()}-${Math.random()}`,
      x,
      y,
      size,
    };

    setRipples((prev) => [...prev, newRipple]);

    // Forward click
    if (onClick) {
      onClick(e);
    }
  };

  // Clean up ripples after animation finishes (600ms matching ripple-animation in CSS)
  useLayoutEffect(() => {
    if (ripples.length > 0) {
      const timer = setTimeout(() => {
        setRipples((prev) => prev.slice(1));
      }, 6000); // large safety threshold, state cleanup handles older items
      return () => clearTimeout(timer);
    }
  }, [ripples]);

  const handleRippleEnd = (id: string) => {
    setRipples((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <button
      id={id}
      onClick={handleClick}
      className={`relative overflow-hidden cursor-pointer select-none ${className}`}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="click-ripple"
          onAnimationEnd={() => handleRippleEnd(ripple.id)}
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
          }}
        />
      ))}
    </button>
  );
}
