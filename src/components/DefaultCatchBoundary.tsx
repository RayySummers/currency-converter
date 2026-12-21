import {
  ErrorComponent,
  Link,
  rootRouteId,
  useMatch,
  useRouter,
} from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";

export function DefaultCatchBoundary({ error }: ErrorComponentProps) {
  const router = useRouter();
  const isRoot = useMatch({
    strict: false,
    select: (state) => state.id === rootRouteId,
  });

  console.error("DefaultCatchBoundary Error:", error);

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-6 p-6 text-on-surface">
      <ErrorComponent error={error} />
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => router.invalidate()}
          className="state-layer overflow-hidden rounded-full bg-primary px-6 py-3 text-sm font-bold text-on-primary"
        >
          Try Again
        </button>
        {isRoot ? (
          <Link
            to="/"
            className="state-layer overflow-hidden rounded-full bg-secondary-container px-6 py-3 text-sm font-bold text-on-secondary-container"
          >
            Home
          </Link>
        ) : (
          <Link
            to="/"
            className="state-layer overflow-hidden rounded-full bg-secondary-container px-6 py-3 text-sm font-bold text-on-secondary-container"
            onClick={(event) => {
              event.preventDefault();
              window.history.back();
            }}
          >
            Go Back
          </Link>
        )}
      </div>
    </div>
  );
}
