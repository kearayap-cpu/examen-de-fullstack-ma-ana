import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductById } from '../services/api';
import { useCart } from '../context/CartContext';

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    getProductById(id).then((r) => setProduct(r.data)).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(price);

  if (loading) return <div className="container py-5 text-center"><div className="spinner-border text-warning"></div></div>;
  if (!product) return <div className="container py-5 text-center"><h2 style={{ color: '#c5a059' }}>No encontrado</h2></div>;

  return (
    <div className="container py-5">
      <div className="row g-4">
        <div className="col-md-6">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="detail-img" />
          ) : (
            <div className="detail-img d-flex align-items-center justify-content-center" style={{ background: '#1c1c20', minHeight: 300 }}>
              <span className="text-secondary">Sin imagen</span>
            </div>
          )}
        </div>
        <div className="col-md-6">
          <h1 style={{ color: '#c5a059', fontFamily: 'Oswald' }}>{product.name}</h1>
          <p className="text-secondary">
            {product.brand && <><strong>Marca:</strong> {product.brand}<br /></>}
            {product.originCountry && <><strong>País de origen:</strong> {product.originCountry}</>}
          </p>
          <p style={{ fontSize: '1.1rem', lineHeight: 1.7 }}>{product.description}</p>
          <div className="d-flex gap-3 align-items-center my-4">
            <span className="price" style={{ fontSize: '1.8rem' }}>{formatPrice(product.price)}</span>
            <span className={`badge ${product.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
              {product.stock > 0 ? `Stock: ${product.stock}` : 'Agotado'}
            </span>
          </div>
          <button className="btn btn-gold btn-lg me-2" disabled={product.stock <= 0} onClick={() => addToCart(product)}>
            Agregar al carrito
          </button>
          <Link to="/productos" className="btn btn-outline-gold btn-lg">Volver</Link>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
