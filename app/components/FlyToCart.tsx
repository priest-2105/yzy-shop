"use client";

import { useEffect, useState } from "react";

export type Flight = {
  id: number;
  src: string;
  startRect: DOMRect;
  endRect: DOMRect;
};

export function FlyToCart({
  flight,
  onDone,
}: {
  flight: Flight | null;
  onDone: () => void;
}) {
  const [phase, setPhase] = useState<"start" | "end">("start");

  useEffect(() => {
    if (!flight) return;
    setPhase("start");
    // Two rAFs: first commits the "start" position with no transition,
    // second flips to "end" so the browser actually animates the change.
    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => setPhase("end"));
      return () => cancelAnimationFrame(raf2);
    });
    return () => cancelAnimationFrame(raf1);
  }, [flight]);

  if (!flight) return null;

  const { startRect, endRect } = flight;
  const startCenterX = startRect.left + startRect.width / 2;
  const startCenterY = startRect.top + startRect.height / 2;
  const endCenterX = endRect.left + endRect.width / 2;
  const endCenterY = endRect.top + endRect.height / 2;
  const scale = phase === "end" ? Math.max(endRect.width / startRect.width, 0.06) : 1;
  const translateX = phase === "end" ? endCenterX - startCenterX : 0;
  const translateY = phase === "end" ? endCenterY - startCenterY : 0;

  return (
    <img
      src={flight.src}
      alt=""
      onTransitionEnd={onDone}
      className="pointer-events-none fixed z-50"
      style={{
        left: startRect.left,
        top: startRect.top,
        width: startRect.width,
        height: startRect.height,
        transform: `translate(${translateX}px, ${translateY}px) scale(${scale})`,
        transformOrigin: "center center",
        opacity: phase === "end" ? 0 : 1,
        transition:
          "transform 650ms cubic-bezier(.3,.7,.4,1), opacity 650ms ease-in",
      }}
    />
  );
}
