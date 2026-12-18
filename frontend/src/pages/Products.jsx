import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/api';
import { useCart } from '../context/CartContext';
import Reveal from '../components/Reveal';
import SkeletonCards from '../components/SkeletonCards';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    getProducts()
      .then((res) => setProducts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(price);

  const handleAdd = (p) => {
    const res = addToCart(p);
    setToast(res.message);
    setTimeout(() => setToast(''), 2000);
  };

  return (
    <div className="container py-5">
      <h1 className="section-title">Productos de Grooming</h1>
      {toast && (
        <div className="alert alert-info py-2" role="alert">
          {toast}
        </div>
      )}
      {loading ? (
        <SkeletonCards count={6} />
      ) : (
        <div className="row g-4">
          {products.map((p, i) => (
            <Reveal className="col-md-6 col-lg-4" key={p.id} delay={(i % 6) * 80}>
              <div className="card card-asere h-100">
                <Link to={`/productos/${p.id}`}>
                  <img
                    src={p.imageUrl || `https://picsum.photos/seed/prod-${p.id}/600/400`}
                    alt={p.name}
                    className="card-img-top"
                    style={{ height: 180, objectFit: 'cover', background: '#1c1c20' }}
                    onError={(e) => {
                      e.target.src = `https://picsum.photos/seed/fallback-${p.id}/600/400`;
                    }}
                  />
                </Link>
                <div className="card-body d-flex flex-column">
                  <Link to={`/productos/${p.id}`} className="text-decoration-none">
                    <h5 className="card-title">{p.name}</h5>
                  </Link>
                  {(p.brand || p.originCountry) && (
                    <small className="text-secondary mb-1">
                      {p.brand}
                      {p.brand && p.originCountry ? ' · ' : ''}
                      {p.originCountry}
                    </small>
                  )}
                  <p className="card-text flex-grow-1">{p.description?.slice(0, 80)}...</p>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="price">{formatPrice(p.price)}</span>
                    <span className={`badge ${p.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
                      {p.stock > 0 ? `Stock: ${p.stock}` : 'Agotado'}
                    </span>
                  </div>
                  <button
                    className="btn btn-gold btn-sm"
                    disabled={p.stock <= 0}
                    onClick={() => handleAdd(p)}
                  >
                    {p.stock <= 0 ? 'Sin stock' : 'Agregar al carrito'}
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}

export default Products;
