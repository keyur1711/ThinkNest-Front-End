export default function ShinyText({
  text = '',
  disabled = false,
  speed = 4,
  className = '',
  color = '#15803d',
  shimmerColor = 'rgba(255, 255, 255, 0.95)',
  children,
}) {
  const animationDuration = `${speed}s`;

  return (
    <span
      className={`inline-block bg-clip-text text-transparent font-semibold transition-all ${
        disabled ? '' : 'animate-shine'
      } ${className}`}
      style={{
        backgroundImage: `linear-gradient(120deg, ${color} 30%, ${shimmerColor} 50%, ${color} 70%)`,
        backgroundSize: '200% 100%',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        animationDuration: animationDuration,
      }}
    >
      {text || children}
    </span>
  );
}
