'use client';

import React, { useEffect, useRef } from 'react';

export function FestiveParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 95 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: i % 4 === 0 ? Math.random() * 2.8 + 1.8 : Math.random() * 2.1 + 0.9,
      speedY: Math.random() * 0.95 + 0.35,
      speedX: (Math.random() - 0.5) * 0.55,
      swayOffset: Math.random() * Math.PI * 2,
      isGold: i % 5 === 0,
      isFlake: i % 4 === 0,
      alpha: Math.random() * 0.6 + 0.25,
    }));

    let frame = 0;
    const draw = () => {
      frame += 0.015;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(frame + p.swayOffset) * 0.25;

        if (p.y > canvas.height + 10) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 10) p.x = -5;
        if (p.x < -10) p.x = canvas.width + 5;

        if (p.isFlake && !p.isGold) {
          // Draw soft 6-point snowflake
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(frame * 0.6 + p.swayOffset);
          ctx.strokeStyle = `rgba(255, 255, 255, ${p.alpha * 0.75})`;
          ctx.lineWidth = 1;
          for (let arm = 0; arm < 3; arm++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(-p.r * 1.4, 0);
            ctx.lineTo(p.r * 1.4, 0);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.isGold
            ? `rgba(245, 196, 81, ${p.alpha})`
            : `rgba(255, 255, 255, ${p.alpha * 0.75})`;
          ctx.fill();
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
      aria-hidden="true"
    />
  );
}
