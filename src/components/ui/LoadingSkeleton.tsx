export function LoadingSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="stack" aria-label="Chargement" aria-live="polite">
      {Array.from({ length: count }).map((_, index) => (
        <div className="skeleton" key={index} style={{ height: index === 0 ? 124 : 92 }} />
      ))}
    </div>
  );
}
