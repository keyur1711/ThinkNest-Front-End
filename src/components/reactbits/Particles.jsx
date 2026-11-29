import { useEffect, useRef } from 'react';

export default function Particles({
  particleColors = ['#22c55e', '#16a34a', '#86efac', '#10b981'],
  particleCount = 65,
  speed = 0.5,
  particleBaseSize = 2.5,
  connectLines = true,
  lineColor = 'rgba(34, 197, 94, 0.12)',
  mouseLineColor = 'rgba(22, 163, 74, 0.22)',
  mouseRadius = 150,
  className = '',
}) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -1000, y: -1000, isActive: false });
  const particlesRef = useRef([]);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    const handleMouseMove = (e) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.isActive = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.isActive = false;
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
    };

    const initParticles = () => {
      const particles = [];
      const count = Math.min(particleCount, Math.floor((canvas.width * canvas.height) / 18000));

      for (let i = 0; i < count; i++) {
        const color = particleColors[Math.floor(Math.random() * particleColors.length)];
        const size = Math.random() * particleBaseSize + 1.2;
        const speedMultiplier = (Math.random() * 0.8 + 0.4) * speed;
        const angle = Math.random() * Math.PI * 2;

        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: Math.cos(angle) * speedMultiplier,
          vy: Math.sin(angle) * speedMultiplier,
          originVx: Math.cos(angle) * speedMultiplier,
          originVy: Math.sin(angle) * speedMultiplier,
          size,
          color,
          alpha: Math.random() * 0.5 + 0.3,
        });
      }
      particlesRef.current = particles;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const mouse = mouseRef.current;
      const particles = particlesRef.current;
      const numParticles = particles.length;

      // Update and draw particles
      for (let i = 0; i < numParticles; i++) {
        const p = particles[i];

        // Natural movement
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around boundaries
        if (p.x < -10) p.x = canvas.width + 10;
        else if (p.x > canvas.width + 10) p.x = -10;
        if (p.y < -10) p.y = canvas.height + 10;
        else if (p.y > canvas.height + 10) p.y = -10;

        // Mouse interaction (repulsion & attraction web)
        if (mouse.isActive) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < mouseRadius) {
            // Push particle away smoothly
            const force = (mouseRadius - distance) / mouseRadius;
            const directionX = dx / distance;
            const directionY = dy / distance;
            p.x -= directionX * force * 3;
            p.y -= directionY * force * 3;

            // Connect line to mouse cursor
            ctx.beginPath();
            ctx.strokeStyle = mouseLineColor;
            ctx.lineWidth = 1.2 * force;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }

        // Draw particle dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        // Connect lines between nearby particles
        if (connectLines) {
          for (let j = i + 1; j < numParticles; j++) {
            const p2 = particles[j];
            const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
            const maxDistance = 95;

            if (dist < maxDistance) {
              const alpha = (1 - dist / maxDistance) * 0.35;
              ctx.beginPath();
              ctx.strokeStyle = lineColor;
              ctx.globalAlpha = alpha;
              ctx.lineWidth = 0.8;
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
              ctx.globalAlpha = 1.0;
            }
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [particleColors, particleCount, speed, particleBaseSize, connectLines, lineColor, mouseLineColor, mouseRadius]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-0 ${className}`}
      style={{ width: '100vw', height: '100vh' }}
    />
  );
}
