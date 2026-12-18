/** Tarjetas "fantasma" mientras cargan productos/servicios. */
function SkeletonCards({ count = 6, colClass = 'col-md-6 col-lg-4' }) {
  return (
    <div className="row g-4" aria-busy="true" aria-label="Cargando">
      {Array.from({ length: count }).map((_, i) => (
        <div className={colClass} key={i}>
          <div className="card card-asere skeleton-card h-100">
            <div className="skeleton" style={{ height: 170, borderRadius: 0 }} />
            <div className="card-body">
              <div className="skeleton mb-3" style={{ height: 20, width: '70%' }} />
              <div className="skeleton mb-2" style={{ height: 12, width: '100%' }} />
              <div className="skeleton mb-3" style={{ height: 12, width: '85%' }} />
              <div className="skeleton" style={{ height: 22, width: '35%' }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default SkeletonCards;
