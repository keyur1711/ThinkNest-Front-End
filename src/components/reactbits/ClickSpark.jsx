import { useRef, useEffect } from 'react';

export default function ClickSpark({
  sparkColor = '#22c55e',
  sparkSize = 10,
  sparkRadius = 24,
  sparkCount = 8,
  duration = 450,
  extraScale = 1.0,
}) {
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const handleClick = (e) => {
      const now = performance.now();
      const count = sparkCount;
      for (let i = 0; i < count; i++) {
        const angle = (i * 2 * Math.PI) / count + (Math.random() - 0.5) * 0.4;
        sparksRef.current.push({
          x: e.clientX,
          y: e.clientY,
          angle,
          startTime: now,
        });
      }
    };

    window.addEventListener('click', handleClick);

    const animate = (time) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = time - spark.startTime;
        if (elapsed >= duration) return false;

        const progress = elapsed / duration;
        const distance = progress * sparkRadius * extraScale;
        const currentSize = sparkSize * (1 - progress);

        const x1 = spark.x + Math.cos(spark.angle) * (distance * 0.4);
        const y1 = spark.y + Math.sin(spark.angle) * (distance * 0.4);
        const x2 = spark.x + Math.cos(spark.angle) * distance;
        const y2 = spark.y + Math.sin(spark.angle) * distance;

        ctx.strokeStyle = sparkColor;
        ctx.lineWidth = currentSize;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        return true;
      });

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('click', handleClick);
      cancelAnimationFrame(animationId);
    };
  }, [sparkColor, sparkSize, sparkRadius, sparkCount, duration, extraScale]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[99999]"
      style={{ width: '100vw', height: '100vh' }}
    />
  );
}
