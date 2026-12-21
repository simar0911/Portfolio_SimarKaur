import React, { useEffect, useRef } from "react";

const LIGHT_PALETTE = [
  { r: 216, g: 141, b: 168 }, // dusty rose
  { r: 186, g: 162, b: 226 }, // soft lavender
  { r: 240, g: 186, b: 206 }, // blush pink
  { r: 150, g: 110, b: 138 }, // muted plum
];

const DARK_PALETTE = [
  { r: 238, g: 168, b: 200 }, // luminous rose
  { r: 194, g: 168, b: 248 }, // glowing lavender
  { r: 255, g: 232, b: 242 }, // soft pearl
  { r: 218, g: 144, b: 186 }, // dusty orchid
];

function createParticles(width, height, count) {
  const particles = [];
  for (let i = 0; i < count; i += 1) {
    const colorIndex = i % 4;
    const radius = Math.random() * 2.1 + 0.9;
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.24 - 0.03,
      r: radius,
      baseAlpha: Math.random() * 0.45 + 0.25,
      twinkleSpeed: Math.random() * 0.015 + 0.006,
      twinklePhase: Math.random() * Math.PI * 2,
      colorIndex,
      depth: Math.random() * 0.65 + 0.35,
    });
  }
  return particles;
}

export default function ParticleUniverse({ dark, containerRef }) {
  const canvasRef = useRef(null);
  const darkRef = useRef(dark);

  useEffect(() => {
    darkRef.current = dark;
  }, [dark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = containerRef?.current || canvas?.parentElement;
    if (!canvas || !host) return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, active: false, smoothX: 0, smoothY: 0 };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let rafId = null;
    let isVisible = true;
    let isPageVisible = !document.hidden;
    let frame = 0;

    const computeCount = (w) => {
      if (w < 520) return 24;
      if (w < 900) return 40;
      return 62;
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = computeCount(width);
      if (particles.length === 0 || Math.abs(particles.length - targetCount) > 8) {
        particles = createParticles(width, height, targetCount);
      } else {
        particles.forEach((p) => {
          p.x = Math.min(p.x, width);
          p.y = Math.min(p.y, height);
        });
      }

      if (motionQuery.matches) {
        drawFrame(true);
      }
    };

    const drawFrame = (staticOnly = false) => {
      const isDark = darkRef.current;
      const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
      const maxDist = width < 640 ? 96 : 138;
      const maxDistSq = maxDist * maxDist;

      ctx.clearRect(0, 0, width, height);

      if (pointer.active && !staticOnly) {
        pointer.smoothX += (pointer.x - pointer.smoothX) * 0.08;
        pointer.smoothY += (pointer.y - pointer.smoothY) * 0.08;

        const cursorGlow = ctx.createRadialGradient(
          pointer.smoothX,
          pointer.smoothY,
          0,
          pointer.smoothX,
          pointer.smoothY,
          width < 640 ? 150 : 250
        );
        if (isDark) {
          cursorGlow.addColorStop(0, "rgba(232, 168, 206, 0.14)");
          cursorGlow.addColorStop(0.5, "rgba(182, 154, 240, 0.06)");
          cursorGlow.addColorStop(1, "rgba(182, 154, 240, 0)");
        } else {
          cursorGlow.addColorStop(0, "rgba(218, 148, 180, 0.16)");
          cursorGlow.addColorStop(0.5, "rgba(190, 166, 232, 0.07)");
          cursorGlow.addColorStop(1, "rgba(190, 166, 232, 0)");
        }
        ctx.fillStyle = cursorGlow;
        ctx.fillRect(0, 0, width, height);
      }

      // Subtle connecting lines
      ctx.lineWidth = isDark ? 0.85 : 0.75;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        const ax = a.x + (pointer.active ? (pointer.smoothX - width / 2) * 0.025 * a.depth : 0);
        const ay = a.y + (pointer.active ? (pointer.smoothY - height / 2) * 0.025 * a.depth : 0);

        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const bx = b.x + (pointer.active ? (pointer.smoothX - width / 2) * 0.025 * b.depth : 0);
          const by = b.y + (pointer.active ? (pointer.smoothY - height / 2) * 0.025 * b.depth : 0);

          const dx = ax - bx;
          const dy = ay - by;
          const distSq = dx * dx + dy * dy;

          if (distSq < maxDistSq) {
            const strength = 1 - Math.sqrt(distSq) / maxDist;
            const alpha = strength * strength * (isDark ? 0.24 : 0.22);
            const ca = palette[a.colorIndex];
            ctx.strokeStyle = `rgba(${ca.r}, ${ca.g}, ${ca.b}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }
      }

      // Update & draw glowing particles
      const pad = 20;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (!staticOnly) {
          p.x += p.vx;
          p.y += p.vy;

          if (pointer.active) {
            const dx = pointer.smoothX - p.x;
            const dy = pointer.smoothY - p.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 185 * 185 && distSq > 400) {
              const dist = Math.sqrt(distSq);
              const pull = (1 - dist / 185) * 0.014 * p.depth;
              p.x += (dx / dist) * pull * 8;
              p.y += (dy / dist) * pull * 8;
            }
          }

          if (p.x < -pad) p.x = width + pad;
          if (p.x > width + pad) p.x = -pad;
          if (p.y < -pad) p.y = height + pad;
          if (p.y > height + pad) p.y = -pad;
        }

        const px = p.x + (pointer.active ? (pointer.smoothX - width / 2) * 0.025 * p.depth : 0);
        const py = p.y + (pointer.active ? (pointer.smoothY - height / 2) * 0.025 * p.depth : 0);
        const twinkle = staticOnly
          ? 1
          : 0.72 + Math.sin(frame * p.twinkleSpeed + p.twinklePhase) * 0.28;
        const alpha = Math.min(1, p.baseAlpha * twinkle * (isDark ? 1.15 : 0.95));
        const c = palette[p.colorIndex];

        // Soft outer halo
        const haloRadius = p.r * (isDark ? 5.2 : 4.4);
        const halo = ctx.createRadialGradient(px, py, 0, px, py, haloRadius);
        halo.addColorStop(0, `rgba(${c.r}, ${c.g}, ${c.b}, ${(alpha * 0.55).toFixed(3)})`);
        halo.addColorStop(0.45, `rgba(${c.r}, ${c.g}, ${c.b}, ${(alpha * 0.14).toFixed(3)})`);
        halo.addColorStop(1, `rgba(${c.r}, ${c.g}, ${c.b}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp glowing core
        ctx.fillStyle = isDark
          ? `rgba(255, 244, 249, ${Math.min(1, alpha * 0.92).toFixed(3)})`
          : `rgba(${c.r}, ${c.g}, ${c.b}, ${Math.min(1, alpha * 0.95).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      frame += 1;
    };

    const tick = () => {
      if (!isVisible || !isPageVisible || motionQuery.matches) {
        rafId = null;
        return;
      }
      drawFrame(false);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (motionQuery.matches) {
        drawFrame(true);
        return;
      }
      if (rafId === null && isVisible && isPageVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handlePointerMove = (e) => {
      if (motionQuery.matches) return;
      const rect = host.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (!pointer.active) {
        pointer.smoothX = x;
        pointer.smoothY = y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) start();
      else stop();
    };

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        stop();
        drawFrame(true);
      } else {
        start();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) start();
        else stop();
      },
      { threshold: 0 }
    );

    const resizeObserver = new ResizeObserver(resize);

    resize();
    observer.observe(host);
    resizeObserver.observe(host);
    host.addEventListener("pointermove", handlePointerMove, { passive: true });
    host.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener?.("change", handleMotionChange);

    start();

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener?.("change", handleMotionChange);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      className="particle-universe"
      aria-hidden="true"
    />
  );
}
