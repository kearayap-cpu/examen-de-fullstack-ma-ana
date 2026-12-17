import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getFeaturedServices, getFeaturedProducts } from '../services/api';
import gsap from 'gsap';

function Home() {
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const heroRef = useRef(null);
  const cardsRef = useRef(null);

  useEffect(() => {
    Promise.all([getFeaturedServices(), getFeaturedProducts()])
      .then(([s, p]) => {
        setServices(s.data);
        setProducts(p.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (heroRef.current) {
      gsap.fromTo(
        heroRef.current.querySelectorAll('h1, p, a'),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'power2.out' }
      );
    }
  }, []);

  useEffect(() => {
    if (!loading && cardsRef.current) {
      gsap.fromTo(
        cardsRef.current.querySelectorAll('.card-asere'),
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: 'power2.out' }
      );
    }
  }, [loading]);

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(price);

  return (
    <>
      <section className="hero" ref={heroRef} style={{ background: 'transparent', borderBottom: '1px solid var(--border)' }}>
        <div className="container text-center py-5">
          <h1>ASERE BARBERSHOP</h1>
          <p>
            Estilo urbano industrial. Cortes precisos, rituales de barba y productos de grooming.
            Reserva online o gana un corte gratis en Tetris.
          </p>
          <Link to="/reservas" className="btn btn-gold btn-lg me-2">Reservar ahora</Link>
          <Link to="/lista-precios" className="btn btn-outline-gold btn-lg">Ver precios</Link>
        </div>
      </section>

      <div className="container py-5" ref={cardsRef}>
        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>
        ) : (
          <>
            <h2 className="section-title">Servicios destacados</h2>
            <div className="row g-4 mb-5">
              {services.map((s) => (
                <div className="col-md-4" key={s.id}>
                  <Link to={`/servicios/${s.id}`} className="text-decoration-none">
                    <div className="card card-asere h-100">
                      {s.imageUrl && (
                        <img
                          src={s.imageUrl}
                          alt={s.name}
                          className="card-img-top"
                          style={{ height: 180, objectFit: 'cover' }}
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      )}
                      <div className="card-body">
                        <h5 className="card-title">{s.name}</h5>
                        <p className="card-text">{s.description?.slice(0, 80)}...</p>
                        <span className="price">{formatPrice(s.price)}</span>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
            <h2 className="section-title">Productos destacados</h2>
            <div className="row g-4">
              {products.map((p) => (
                <div className="col-md-4" key={p.id}>
                  <Link to={`/productos/${p.id}`} className="text-decoration-none">
                    <div className="card card-asere h-100">
                      {p.imageUrl && (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="card-img-top"
                          style={{ height: 180, objectFit: 'cover' }}
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      )}
                      <div className="card-body">
                        <h5 className="card-title">{p.name}</h5>
                        <p className="card-text">{p.description?.slice(0, 80)}...</p>
                        <span className="price">{formatPrice(p.price)}</span>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default Home;
