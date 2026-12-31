"use client";
import { useEffect, useRef } from "react";

export default function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), dx: (Math.random() - 0.5) * 0.0006, dy: (Math.random() - 0.5) * 0.0006 }));
    let frame = 0;
    function draw() {
      const w = (canvas.width = innerWidth), h = (canvas.height = innerHeight);
      dots.forEach((d, i) => {
        d.x = (d.x + d.dx + 1) % 1; d.y = (d.y + d.dy + 1) % 1;
        ctx.fillStyle = "#35D6E8"; ctx.beginPath(); ctx.arc(d.x * w, d.y * h, 1.8, 0, 7); ctx.fill();
        for (const o of dots.slice(i + 1)) {
          const dist = Math.hypot((d.x - o.x) * w, (d.y - o.y) * h);
          if (dist > 140) continue;
          ctx.strokeStyle = `rgba(120,107,255,${1 - dist / 140})`;
          ctx.beginPath(); ctx.moveTo(d.x * w, d.y * h); ctx.lineTo(o.x * w, o.y * h); ctx.stroke();
        }
      });
      if (!still) frame = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);
  return <><canvas ref={ref} className="bg" aria-hidden="true" /><div className="floor" aria-hidden="true" /></>;
}
