import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getServiceById } from '../services/api';

function ServiceDetail() {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getServiceById(id).then((r) => setService(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(price);

  if (loading) return <div className="container py-5 text-center"><div className="spinner-border text-warning"></div></div>;
  if (!service) return <div className="container py-5 text-center"><h2 style={{ color: '#c5a059' }}>No encontrado</h2></div>;

  return (
    <div className="container py-5">
      <div className="row g-4">
        <div className="col-md-6">
          {service.imageUrl ? (
            <img src={service.imageUrl} alt={service.name} className="detail-img" />
          ) : (
            <div className="detail-img d-flex align-items-center justify-content-center" style={{ background: '#1c1c20', minHeight: 300 }}>
              <span className="text-secondary">Sin imagen</span>
            </div>
          )}
        </div>
        <div className="col-md-6">
          <h1 style={{ color: '#c5a059', fontFamily: 'Oswald' }}>{service.name}</h1>
          <p className="text-secondary">{service.category} · {service.durationMinutes} min</p>
          <div
            style={{ fontSize: '1.1rem', lineHeight: 1.7 }}
            dangerouslySetInnerHTML={{
              __html: service.description?.includes('<')
                ? service.description
                : `<p>${service.description || ''}</p>`,
            }}
          />
          {service.technicalDetails && (
            <div className="admin-card mt-3 mb-3">
              <h6 style={{ color: '#c5a059' }}>Herramientas y técnica</h6>
              <p className="mb-0 text-secondary">{service.technicalDetails}</p>
            </div>
          )}
          <div className="my-3">
            <span className="price" style={{ fontSize: '1.8rem' }}>{formatPrice(service.price)}</span>
          </div>
          <Link to="/reservas" className="btn btn-gold btn-lg me-2">Reservar este servicio</Link>
          <Link to="/servicios" className="btn btn-outline-gold btn-lg">Volver</Link>
        </div>
      </div>
    </div>
  );
}

export default ServiceDetail;
