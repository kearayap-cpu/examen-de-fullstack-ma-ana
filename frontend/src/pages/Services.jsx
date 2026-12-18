import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getServices } from '../services/api';
import Reveal from '../components/Reveal';
import SkeletonCards from '../components/SkeletonCards';

const CATEGORIES = {
  HAIRCUT: 'Cortes',
  BEARD: 'Barba',
  EYEBROW: 'Cejas',
  COMBO: 'Combos VIP',
  OTHER: 'Otros',
};

function Services() {
  const [services, setServices] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getServices()
      .then((res) => setServices(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'ALL' ? services : services.filter((s) => s.category === filter);

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(price);

  return (
    <div className="container py-5">
      <h1 className="section-title">Nuestros Servicios</h1>

      <div className="mb-4 d-flex flex-wrap gap-2">
        <button
          className={`btn btn-sm ${filter === 'ALL' ? 'btn-gold' : 'btn-outline-gold'}`}
          onClick={() => setFilter('ALL')}
        >
          Todos
        </button>
        {Object.entries(CATEGORIES).map(([key, label]) => (
          <button
            key={key}
            className={`btn btn-sm ${filter === key ? 'btn-gold' : 'btn-outline-gold'}`}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonCards count={6} />
      ) : (
        <div className="row g-4">
          {filtered.map((s, i) => (
            <Reveal className="col-md-6 col-lg-4" key={s.id} delay={(i % 6) * 80}>
              <Link to={`/servicios/${s.id}`} className="text-decoration-none">
                <div className="card card-asere h-100">
                  <img
                    src={s.imageUrl || `https://picsum.photos/seed/svc-${s.id}/600/400`}
                    alt={s.name}
                    className="card-img-top"
                    style={{ height: 160, objectFit: 'cover', background: '#1c1c20' }}
                    onError={(e) => {
                      e.target.src = `https://picsum.photos/seed/svc-fb-${s.id}/600/400`;
                    }}
                  />
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between">
                      <h5 className="card-title">{s.name}</h5>
                      <span className="badge bg-secondary">{CATEGORIES[s.category] || s.category}</span>
                    </div>
                    <p className="card-text flex-grow-1">{s.description?.slice(0, 90)}...</p>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="price">{formatPrice(s.price)}</span>
                      <small className="text-secondary">{s.durationMinutes} min</small>
                    </div>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
          {filtered.length === 0 && (
            <p className="text-secondary">No hay servicios en esta categoría.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default Services;
