import React from 'react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  glowColor?: string;
  variant?: 'cyan' | 'violet';
  [key: string]: any; // Allow for React special props like key
}

export const GlassCard = ({ children, className, onClick, glowColor, variant, ...props }: GlassCardProps) => (
  <motion.div
    whileHover={onClick ? { scale: 1.02 } : {}}
    whileTap={onClick ? { scale: 0.98 } : {}}
    onClick={onClick}
    className={cn(
      "nexus-glass p-6 overflow-hidden relative group",
      variant === 'cyan' && "cyan-glow",
      variant === 'violet' && "violet-glow",
      className
    )}
    style={glowColor && !variant ? { border: `1px solid ${glowColor}66`, boxShadow: `0 0 15px ${glowColor}22` } : {}}
    {...props}
  >
    <div className="relative z-10">
      {children}
    </div>
  </motion.div>
);

export const Button = ({ children, onClick, variant = 'primary', size = 'md', className, icon: Icon }: { children: React.ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' | 'lg'; className?: string; icon?: any }) => {
  const variants = {
    primary: 'bg-nexus-cyan text-nexus-bg shadow-[0_0_15px_rgba(0,245,255,0.4)]',
    secondary: 'bg-nexus-violet text-white shadow-[0_0_15px_rgba(139,92,246,0.4)]',
    ghost: 'bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10',
    danger: 'bg-nexus-coral text-white shadow-[0_0_15px_rgba(255,79,107,0.4)]'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest',
    md: 'px-6 py-3',
    lg: 'px-8 py-4 text-sm font-bold uppercase tracking-wider'
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "rounded-xl transition-all flex items-center justify-center gap-2",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {Icon && <Icon size={size === 'sm' ? 14 : 20} />}
      {children}
    </motion.button>
  );
};
