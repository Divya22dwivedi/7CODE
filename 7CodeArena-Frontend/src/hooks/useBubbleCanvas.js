import { useEffect, useRef } from "react";

export const useBubbleCanvas = (canvasRef, bubbleGradients = []) => {
  const bubblesRef = useRef([]);
  const animationRef = useRef(null);
  const lastTimeRef = useRef(0);

  const spawnIndexRef = useRef(0);
  const spawnTimerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    let width = canvas.offsetWidth;
    let height = canvas.offsetHeight || 700;

    const dpr = window.devicePixelRatio || 1;

    // =========================
    // RESIZE
    // =========================
    const resize = () => {
      width = canvas.offsetWidth;
      height = canvas.offsetHeight || 700;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };

    resize();

    // =========================
    // BUBBLE VISUALS
    // =========================
    const createBubbleVisuals = (ctx, b) => {
      const r = b.size / 2;
      const cx = r;
      const cy = r;

      const visuals = {};

      visuals.colorBase = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
      visuals.colorBase.addColorStop(0, b.gradient[0]);
      visuals.colorBase.addColorStop(1, b.gradient[1]);

      visuals.glass = ctx.createRadialGradient(
        cx - r * 0.4,
        cy - r * 0.4,
        r * 0.05,
        cx,
        cy,
        r
      );
      visuals.glass.addColorStop(0, "rgba(255,255,255,0.9)");
      visuals.glass.addColorStop(0.75, "rgba(255,255,255,0)");

      visuals.light = ctx.createRadialGradient(
        cx - r * 0.5,
        cy - r * 0.5,
        0,
        cx,
        cy,
        r
      );
      visuals.light.addColorStop(0, "rgba(255,255,255,0.6)");
      visuals.light.addColorStop(1, "transparent");

      visuals.shadow = ctx.createRadialGradient(
        cx + r * 0.6,
        cy + r * 0.6,
        0,
        cx,
        cy,
        r
      );
      visuals.shadow.addColorStop(0, "rgba(0,0,0,0.25)");
      visuals.shadow.addColorStop(1, "transparent");

      return visuals;
    };

    // =========================
    // INIT BUBBLES (POOL)
    // =========================
    const bubblePool = bubbleGradients.map((gradient) => {
      const size = 180 + Math.random() * 50;

      const b = {
        x: Math.random() * (width - size),
        y: Math.random() * (height - size),
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        size,
        gradient,
      };

      b.visuals = createBubbleVisuals(ctx, b);

      return b;
    });

    bubblesRef.current = [];

    // =========================
    // SPAWN SYSTEM
    // =========================
    const spawnNextBubble = () => {
      const index = spawnIndexRef.current;

      if (index >= bubblePool.length) return;

      const bubble = bubblePool[index];

      bubble.x = Math.random() * width;
      bubble.y = -100;

      bubblesRef.current.push(bubble);

      spawnIndexRef.current++;

      spawnTimerRef.current = setTimeout(() => {
        spawnNextBubble();
      }, 400);
    };

    spawnNextBubble();

    // =========================
    // DRAW BUBBLE
    // =========================
    const drawBubble = (b) => {
      const r = b.size / 2;
      const cx = b.x + r;
      const cy = b.y + r;

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);

      ctx.globalAlpha = 0.35;
      ctx.fillStyle = b.visuals.colorBase;
      ctx.fill();
      ctx.globalAlpha = 1;

      // glass
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = b.visuals.glass;
      ctx.fill();

      // light
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = b.visuals.light;
      ctx.fill();

      // shadow
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = b.visuals.shadow;
      ctx.fill();

      // border
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.stroke();

      // highlight
      const highlight = ctx.createRadialGradient(
        cx - r * 0.4,
        cy - r * 0.5,
        0,
        cx - r * 0.4,
        cy - r * 0.5,
        r * 0.4
      );

      highlight.addColorStop(0, "rgba(255,255,255,0.95)");
      highlight.addColorStop(1, "rgba(255,255,255,0)");

      ctx.beginPath();
      ctx.arc(cx - r * 0.35, cy - r * 0.35, r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = highlight;
      ctx.fill();

      // reflection
      const reflection = ctx.createRadialGradient(
        cx + r * 0.3,
        cy + r * 0.4,
        0,
        cx + r * 0.3,
        cy + r * 0.4,
        r * 0.5
      );

      reflection.addColorStop(0, "rgba(255,255,255,0.25)");
      reflection.addColorStop(1, "rgba(255,255,255,0)");

      ctx.beginPath();
      ctx.ellipse(
        cx + r * 0.3,
        cy + r * 0.4,
        r * 0.35,
        r * 0.2,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = reflection;
      ctx.fill();
    };

    // =========================
    // ANIMATION LOOP
    // =========================
    const animate = (time) => {
      if (time - lastTimeRef.current < 40) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      lastTimeRef.current = time;

      ctx.clearRect(0, 0, width, height);

      const topBoundary = 0;
      const bottomBoundary = height;

      const newBubbles = bubblesRef.current.map((b) => {
        let nx = b.x + b.vx;
        let ny = b.y + b.vy;
        let nvx = b.vx;
        let nvy = b.vy;

        if (nx < 0) {
          nx = 0;
          nvx = Math.abs(nvx);
        }

        if (nx + b.size > width) {
          nx = width - b.size;
          nvx = -Math.abs(nvx);
        }

        if (ny < topBoundary) {
          ny = topBoundary;
          nvy = Math.abs(nvy);
        }

        if (ny + b.size > bottomBoundary) {
          ny = bottomBoundary - b.size;
          nvy = -Math.abs(nvy);
        }

        return { ...b, x: nx, y: ny, vx: nvx, vy: nvy };
      });

      // =========================
      // COLLISION
      // =========================
      for (let i = 0; i < newBubbles.length; i++) {
        for (let j = i + 1; j < newBubbles.length; j++) {
          const a = newBubbles[i];
          const b = newBubbles[j];

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = (a.size + b.size) / 2;

          if (dist < minDist && dist > 0) {
            const nx = dx / dist;
            const ny = dy / dist;

            const overlap = minDist - dist;

            const pushX = nx * (overlap / 2);
            const pushY = ny * (overlap / 2);

            a.x -= pushX;
            a.y -= pushY;
            b.x += pushX;
            b.y += pushY;

            const va = a.vx * nx + a.vy * ny;
            const vb = b.vx * nx + b.vy * ny;

            a.vx += (vb - va) * nx;
            a.vy += (vb - va) * ny;
            b.vx += (va - vb) * nx;
            b.vy += (va - vb) * ny;
          }
        }
      }

      bubblesRef.current = newBubbles;

      newBubbles.forEach(drawBubble);

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resize);
      clearTimeout(spawnTimerRef.current);
      bubblesRef.current = [];
    };
  }, [canvasRef, bubbleGradients]);
};