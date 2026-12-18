import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { createOrder } from '../services/api';
import { useState } from 'react';
import { COMUNAS } from '../data/comunas';
import { useAuth } from '../context/AuthContext';
import { formatRut, isValidRut, rutForApi } from '../utils/rut';

function Carrito() {
  const { cart, updateQty, removeItem, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [form, setForm] = useState({
    clientName: user?.name || '',
    clientEmail: user?.email || '',
    clientPhone: '',
    rut: user?.rut ? formatRut(user.rut) : '',
    commune: '',
    paymentMethod: 'LOCAL',
  });

  const formatPrice = (p) =>
    new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(p);

  const checkout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!isValidRut(form.rut)) {
      setMsg('RUT inválido. Revisa el número y el dígito verificador.');
      return;
    }
    if (!form.commune) {
      setMsg('Selecciona la comuna desde la que vienes.');
      return;
    }
    setLoading(true);
    setMsg('');
    try {
      await createOrder({
        clientName: form.clientName,
        clientEmail: form.clientEmail,
        clientPhone: form.clientPhone,
        rut: rutForApi(form.rut),
        commune: form.commune,
        itemsJson: JSON.stringify(cart.map((i) => ({ id: i.id, name: i.name, price: i.price, cantidad: i.cantidad }))),
        total: totalPrice,
        paymentMethod: form.paymentMethod,
      });
      clearCart();
      setOrdered(true);
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error al crear el pedido');
    } finally {
      setLoading(false);
    }
  };

  if (ordered) {
    return (
      <div className="container order-success">
        <svg className="check-anim" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="24" />
          <path d="M14 27l8 8 16-17" />
        </svg>
        <h2 className="section-title border-0 mt-3">¡Pedido registrado!</h2>
        <p className="text-secondary mb-4">Te contactaremos para coordinar la entrega/retiro.</p>
        <Link to="/productos" className="btn btn-gold">Seguir comprando</Link>
      </div>
    );
  }

  if (cart.length === 0 && !msg) {
    return (
      <div className="container py-5 text-center">
        <h1 className="section-title">Carrito</h1>
        <p className="text-secondary">Tu carrito está vacío.</p>
        <Link to="/productos" className="btn btn-gold">Ver productos</Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="section-title">Carrito</h1>
      {msg && <div className="alert alert-danger">{msg}</div>}
      {cart.length > 0 && (
        <div className="row g-4">
          <div className="col-lg-7">
            {cart.map((item) => (
              <div key={item.id} className="admin-card mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                  <strong>{item.name}</strong>
                  <div className="text-secondary small">{formatPrice(item.price)} c/u</div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <button className="btn btn-sm btn-outline-gold" onClick={() => updateQty(item.id, item.cantidad - 1)}>-</button>
                  <span>{item.cantidad}</span>
                  <button className="btn btn-sm btn-outline-gold" onClick={() => updateQty(item.id, item.cantidad + 1)}>+</button>
                  <button className="btn btn-sm btn-danger" onClick={() => removeItem(item.id)}>Quitar</button>
                </div>
              </div>
            ))}
            <p className="price fs-4">Total: {formatPrice(totalPrice)}</p>
          </div>
          <div className="col-lg-5">
            <div className="admin-card">
              <h5 style={{ color: '#c5a059' }}>Finalizar compra</h5>
              <form onSubmit={checkout}>
                <div className="mb-2">
                  <label className="form-label">Nombre *</label>
                  <input className="form-control" required value={form.clientName}
                    onChange={(e) => setForm({ ...form, clientName: e.target.value })} />
                </div>
                <div className="mb-2">
                  <label className="form-label">RUT *</label>
                  <input className="form-control" required placeholder="12.345.678-5" maxLength={12}
                    value={form.rut}
                    onChange={(e) => setForm({ ...form, rut: formatRut(e.target.value) })} />
                </div>
                <div className="mb-2">
                  <label className="form-label">Teléfono *</label>
                  <input className="form-control" required value={form.clientPhone}
                    onChange={(e) => setForm({ ...form, clientPhone: e.target.value })} />
                </div>
                <div className="mb-2">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={form.clientEmail}
                    onChange={(e) => setForm({ ...form, clientEmail: e.target.value })} />
                </div>
                <div className="mb-2">
                  <label className="form-label">¿De qué comuna eres? *</label>
                  <select className="form-select" required value={form.commune}
                    onChange={(e) => setForm({ ...form, commune: e.target.value })}>
                    <option value="">Selecciona tu comuna</option>
                    {COMUNAS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Pago</label>
                  <select className="form-select" value={form.paymentMethod}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                    <option value="LOCAL">Pagar en el local</option>
                    <option value="ONLINE">Online</option>
                  </select>
                </div>
                <button className="btn btn-gold w-100" disabled={loading}>
                  {loading ? 'Enviando...' : 'Confirmar pedido'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Carrito;
