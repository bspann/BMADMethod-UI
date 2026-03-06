export default function NoInstallScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 md:px-6">
      <div className="text-center max-w-md">
        <div className="text-5xl mb-6" aria-hidden="true">🚀</div>
        <h1 className="text-xl md:text-2xl font-bold text-[var(--color-text-primary)]">
          Get Started with BMAD
        </h1>
        <p className="mt-3 text-base text-[var(--color-text-secondary)]">
          No BMAD installation was found in this directory. Run the following in your project to get started:
        </p>
        <pre className="mt-3 mb-2 px-4 py-3 rounded-lg bg-[var(--color-bg-elevated)] text-sm text-[var(--color-text-primary)] text-left font-mono overflow-x-auto">
          <code>npx bmad-method@latest</code>
        </pre>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Or visit the GitHub repository for full setup instructions.
        </p>
        <a
          href="https://github.com/bmad-method/BMAD-METHOD"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit BMAD Method on GitHub (opens in new tab)"
          className="mt-6 w-full md:w-auto inline-block text-center px-6 py-3 rounded-full bg-[var(--color-analysis)] text-white font-medium hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-analysis)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-base)]"
        >
          View on GitHub
        </a>
      </div>
    </div>
  );
}
