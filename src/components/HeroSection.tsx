'use client';

export default function HeroSection() {
  return (
    <section className="w-full py-12 md:py-20 text-center">
      <h1 className="text-2xl md:text-4xl font-bold text-[var(--color-text-primary)]">
        Your BMAD Methodology, Visualized
      </h1>
      <p className="mt-3 text-base text-[var(--color-text-secondary)] max-w-xl mx-auto">
        Navigate all phases, workflows, and progress in one interactive dashboard.
      </p>
      <button
        onClick={() => document.getElementById('methodology-map')?.scrollIntoView({ behavior: 'smooth' })}
        className="mt-6 w-full md:w-auto px-6 py-3 rounded-full bg-[var(--color-analysis)] text-white font-medium hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-analysis)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-base)] cursor-pointer"
        aria-label="Scroll to methodology map"
      >
        Explore the Methodology
      </button>
    </section>
  );
}
