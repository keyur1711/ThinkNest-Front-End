import { motion } from 'framer-motion';

export default function Aurora({
  colorStops = [
    'rgba(34, 197, 94, 0.35)',   // emerald-500
    'rgba(16, 185, 129, 0.30)',  // teal-500
    'rgba(56, 189, 248, 0.25)',  // sky-400
    'rgba(245, 158, 11, 0.20)',  // amber-500
  ],
  className = '',
}) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ willChange: 'transform' }}
    >
      <motion.div
        className="absolute -top-[30%] -left-[20%] w-[140%] h-[140%] opacity-70 blur-[90px]"
        animate={{
          rotate: [0, 360],
          scale: [1, 1.15, 1],
        }}
        transition={{
          rotate: { duration: 25, repeat: Infinity, ease: 'linear' },
          scale: { duration: 12, repeat: Infinity, ease: 'easeInOut' },
        }}
        style={{
          background: `radial-gradient(ellipse at 30% 30%, ${colorStops[0]} 0%, transparent 50%),
                       radial-gradient(ellipse at 70% 30%, ${colorStops[1]} 0%, transparent 50%),
                       radial-gradient(ellipse at 30% 70%, ${colorStops[2]} 0%, transparent 50%),
                       radial-gradient(ellipse at 70% 70%, ${colorStops[3]} 0%, transparent 50%)`,
        }}
      />
      <motion.div
        className="absolute -top-[10%] left-[10%] w-[120%] h-[120%] opacity-60 blur-[100px]"
        animate={{
          x: ['-5%', '5%', '-5%'],
          y: ['-5%', '5%', '-5%'],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          background: `radial-gradient(circle at 50% 50%, rgba(52, 211, 153, 0.35) 0%, rgba(14, 165, 233, 0.2) 40%, transparent 70%)`,
        }}
      />
    </div>
  );
}
