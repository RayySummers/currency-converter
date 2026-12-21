import { Link } from "@tanstack/react-router";

export function NotFound({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 p-6 text-center">
      <div className="text-lg font-bold text-on-surface">
        {children || <p>The page you are looking for does not exist.</p>}
      </div>
      <p className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => window.history.back()}
          className="state-layer overflow-hidden rounded-full bg-primary px-6 py-3 text-sm font-bold text-on-primary"
        >
          Go back
        </button>
        <Link
          to="/"
          className="state-layer overflow-hidden rounded-full bg-secondary-container px-6 py-3 text-sm font-bold text-on-secondary-container"
        >
          Start Over
        </Link>
      </p>
    </div>
  );
}
