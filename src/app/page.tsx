"use client";

import TrexScene from "@/components/TrexScene";

export default function Home() {
  return (
    <div className="min-h-screen w-full bg-[#070b19] text-white">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-4">
          T‑Rex 3D
        </h1>
        <p className="text-white/70 mb-6">
          Drag to orbit. Scroll to zoom. Enjoy a simple procedural dinosaur.
        </p>
        <TrexScene />
      </div>
    </div>
  );
}
