import { useEffect, useRef } from 'react';

export default function AnimatedGradient() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;
    let time = 0;

    const resize = () => {
      canvas.width  = canvas.offsetWidth * 2;
      canvas.height = canvas.offsetHeight * 2;
      ctx.scale(2, 2);
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = [[99,91,255],[69,83,255],[159,91,255],[255,122,0]];

    const animate = () => {
      time += 0.003;
      const w = canvas.offsetWidth, h = canvas.offsetHeight;
      const gradient = ctx.createLinearGradient(
        w * (0.3 + 0.2 * Math.sin(time)), 0,
        w * (0.7 + 0.3 * Math.cos(time * 0.7)), h
      );
      gradient.addColorStop(0,   `rgba(${colors[0]},1)`);
      gradient.addColorStop(0.3 + 0.1 * Math.sin(time * 1.2), `rgba(${colors[1]},1)`);
      gradient.addColorStop(0.6 + 0.1 * Math.cos(time * 0.8), `rgba(${colors[2]},0.8)`);
      gradient.addColorStop(1,   `rgba(${colors[3]},0.6)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 3; i++) {
        const x = w * (0.3 + 0.4 * Math.sin(time * (0.5 + i * 0.2) + i * 2));
        const y = h * (0.3 + 0.4 * Math.cos(time * (0.3 + i * 0.15) + i));
        const r = 100 + 50 * Math.sin(time + i);
        const orb = ctx.createRadialGradient(x, y, 0, x, y, r);
        orb.addColorStop(0, 'rgba(255,255,255,0.08)');
        orb.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = orb;
        ctx.fillRect(0, 0, w, h);
      }
      animationId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ filter: 'blur(40px) saturate(1.5)' }}
    />
  );
}