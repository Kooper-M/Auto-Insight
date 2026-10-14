"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type BirdsOptions = {
  el: HTMLDivElement;
  mouseControls: boolean;
  touchControls: boolean;
  gyroControls: boolean;
  minHeight: number;
  minWidth: number;
  scale: number;
  scaleMobile: number;
};

declare global {
  interface Window {
    VANTA?: {
      BIRDS: (options: BirdsOptions) => { destroy: () => void };
    };
  }
}

export default function BirdsBackground() {
  const container = useRef<HTMLDivElement>(null);
  const [threeReady, setThreeReady] = useState(false);
  const [birdsReady, setBirdsReady] = useState(false);

  useEffect(() => {
    if (!birdsReady || !container.current || !window.VANTA) return;

    const effect = window.VANTA.BIRDS({
      el: container.current,
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200,
      minWidth: 200,
      scale: 1,
      scaleMobile: 1,
    });

    return () => effect.destroy();
  }, [birdsReady]);

  return (
    <>
      <div
        ref={container}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#07192f]"
      />
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js"
        onReady={() => setThreeReady(true)}
      />
      {threeReady && (
        <Script
          src="/vanta.birds.min.js"
          onReady={() => setBirdsReady(true)}
        />
      )}
    </>
  );
}
