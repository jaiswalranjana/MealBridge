function LoadingSkeleton({ count = 6 }) {
  return (
    <div className="donations-grid" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton-row">
            <div className="skeleton-line short" />
            <div className="skeleton-pill" />
          </div>
          <div className="skeleton-line title" />
          <div className="skeleton-line medium" />
          <div className="skeleton-line full" />
          <div className="skeleton-line full" />
          <div className="skeleton-btn" />
        </div>
      ))}
    </div>
  );
}

export default LoadingSkeleton;
