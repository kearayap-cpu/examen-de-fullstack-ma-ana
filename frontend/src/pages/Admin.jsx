import { useEffect, useState } from 'react';
import {
  getAppointments, updateAppointmentStatus,
  getAllServices, getAllProducts, getAllBarbers, getOrders, updateOrderStatus,
} from '../services/api';
import { DEFAULT_ITEMS } from './ListaPrecios';
import TipTapEditor from '../components/TipTapEditor';
import { updateService } from '../services/api';
import CatalogCrud from '../components/CatalogCrud';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

function Admin() {
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState('citas');
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editServiceId, setEditServiceId] = useState(null);
  const [editHtml, setEditHtml] = useState('');
  const [loading, setLoading] = useState(true);

  // Price list editor (generador de lista/precios)
  const [priceTitle, setPriceTitle] = useState(() => localStorage.getItem('asere_price_title') || 'ASERE BARBER');
  const [priceItems, setPriceItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('asere_price_list') || 'null') || DEFAULT_ITEMS;
    } catch { return DEFAULT_ITEMS; }
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [a, s, p, b, o] = await Promise.all([
        getAppointments(), getAllServices(), getAllProducts(), getAllBarbers(), getOrders().catch(() => ({ data: [] })),
      ]);
      setAppointments(a.data);
      setServices(s.data);
      setProducts(p.data);
      setBarbers(b.data);
      setOrders(o.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const savePriceList = () => {
    localStorage.setItem('asere_price_list', JSON.stringify(priceItems));
    localStorage.setItem('asere_price_title', priceTitle);
    alert('Lista de precios guardada. Ve a /lista-precios para verla.');
  };

  const changeStatus = async (id, status) => {
    try {
      await updateAppointmentStatus(id, status);
      loadData();
    } catch {
      alert('Error al cambiar estado');
    }
  };

  const changeOrderStatus = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      loadData();
    } catch {
      alert('Error al cambiar estado del pedido');
    }
  };

  const formatDate = (dt) => {
    if (!dt) return '—';
    return new Date(dt).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(price);

  const statusBadge = (status) => {
    const map = { PENDING: 'badge-pending', CONFIRMED: 'badge-confirmed', CANCELLED: 'badge-cancelled', COMPLETED: 'badge-completed', DELIVERED: 'badge-completed' };
    return <span className={`badge ${map[status] || 'bg-secondary'}`}>{status}</span>;
  };

  const tabs = [
    { key: 'citas', label: `Citas (${appointments.length})` },
    { key: 'ordenes', label: `Órdenes (${orders.length})` },
    { key: 'servicios', label: `Servicios (${services.length})` },
    { key: 'productos', label: `Productos (${products.length})` },
    { key: 'barberos', label: `Barberos (${barbers.length})` },
    { key: 'precios', label: 'Lista de precios' },
    { key: 'tiptap', label: 'Editor TipTap' },
  ];

  if (!isAdmin()) {
    return (
      <div className="container py-5 text-center">
        <h1 className="section-title">Acceso restringido</h1>
        <p className="text-secondary">
          {user ? 'Tu cuenta no tiene rol de administrador.' : 'Debes iniciar sesión como administrador.'}
        </p>
        {!user && <Link to="/login" className="btn btn-gold">Iniciar sesión</Link>}
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="section-title">Panel de Administración</h1>

      <ul className="nav nav-pills mb-4 gap-2 flex-wrap">
        {tabs.map((t) => (
          <li className="nav-item" key={t.key}>
            <button
              className="nav-link"
              style={
                tab === t.key
                  ? { backgroundColor: '#c5a059', color: '#0c0c0e' }
                  : { color: '#c5a059', border: '1px solid #c5a059' }
              }
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          </li>
        ))}
      </ul>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-warning"></div></div>
      ) : (
        <>
          {tab === 'citas' && (
            <div className="table-responsive">
              <table className="table table-asere table-hover">
                <thead>
                  <tr>
                    <th>ID</th><th>Cliente</th><th>Teléfono</th><th>Comuna</th><th>Barbero</th><th>Servicio</th>
                    <th>Fecha</th><th>Pago</th><th>Estado</th><th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a) => (
                    <tr key={a.id}>
                      <td>{a.id}</td>
                      <td>{a.clientName}</td>
                      <td>{a.clientPhone}</td>
                      <td>{a.commune || '—'}</td>
                      <td>{a.barberName || a.barberId}</td>
                      <td>{a.serviceName || a.serviceId}</td>
                      <td>{formatDate(a.appointmentDateTime)}</td>
                      <td>{a.paymentMethod}</td>
                      <td>{statusBadge(a.status)}</td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          {a.status === 'PENDING' && (
                            <button className="btn btn-success btn-sm" onClick={() => changeStatus(a.id, 'CONFIRMED')}>Confirmar</button>
                          )}
                          {a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && (
                            <button className="btn btn-danger btn-sm" onClick={() => changeStatus(a.id, 'CANCELLED')}>Cancelar</button>
                          )}
                          {a.status === 'CONFIRMED' && (
                            <button className="btn btn-primary btn-sm" onClick={() => changeStatus(a.id, 'COMPLETED')}>Completar</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {appointments.length === 0 && (
                    <tr><td colSpan="10" className="text-center text-secondary">No hay citas</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'ordenes' && (
            <div className="table-responsive">
              <table className="table table-asere table-hover">
                <thead>
                  <tr><th>ID</th><th>Cliente</th><th>Teléfono</th><th>RUT</th><th>Comuna</th><th>Total</th><th>Pago</th><th>Estado</th><th>Items</th><th>Acciones</th></tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>{o.id}</td>
                      <td>{o.clientName}</td>
                      <td>{o.clientPhone}</td>
                      <td>{o.rut || '—'}</td>
                      <td>{o.commune || '—'}</td>
                      <td>{formatPrice(o.total)}</td>
                      <td>{o.paymentMethod}</td>
                      <td>{statusBadge(o.status)}</td>
                      <td><small>{o.itemsJson}</small></td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          {o.status === 'PENDING' && (
                            <button className="btn btn-success btn-sm" onClick={() => changeOrderStatus(o.id, 'CONFIRMED')}>Confirmar</button>
                          )}
                          {o.status === 'CONFIRMED' && (
                            <button className="btn btn-primary btn-sm" onClick={() => changeOrderStatus(o.id, 'DELIVERED')}>Entregado</button>
                          )}
                          {o.status !== 'CANCELLED' && o.status !== 'DELIVERED' && (
                            <button className="btn btn-danger btn-sm" onClick={() => changeOrderStatus(o.id, 'CANCELLED')}>Cancelar</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr><td colSpan="10" className="text-center text-secondary">No hay órdenes</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'servicios' && (
            <CatalogCrud kind="service" items={services} onChanged={loadData} />
          )}

          {tab === 'productos' && (
            <CatalogCrud kind="product" items={products} onChanged={loadData} />
          )}

          {tab === 'barberos' && (
            <div className="table-responsive">
              <table className="table table-asere table-hover">
                <thead>
                  <tr><th>ID</th><th>Nombre</th><th>Especialidad</th><th>Activo</th></tr>
                </thead>
                <tbody>
                  {barbers.map((b) => (
                    <tr key={b.id}>
                      <td>{b.id}</td>
                      <td>{b.name}</td>
                      <td>{b.specialty || '—'}</td>
                      <td>{b.active ? '✓' : '✗'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'precios' && (
            <div className="admin-card">
              <h5 style={{ color: '#c5a059' }}>Editar lista de precios (se ve en /lista-precios)</h5>
              <div className="mb-3">
                <label className="form-label">Título del cartel</label>
                <input className="form-control" value={priceTitle} onChange={(e) => setPriceTitle(e.target.value)} />
              </div>
              {priceItems.map((item, idx) => (
                <div className="row g-2 mb-2" key={idx}>
                  <div className="col-7">
                    <input
                      className="form-control"
                      value={item.name}
                      onChange={(e) => {
                        const next = [...priceItems];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setPriceItems(next);
                      }}
                    />
                  </div>
                  <div className="col-4">
                    <input
                      className="form-control"
                      value={item.price}
                      onChange={(e) => {
                        const next = [...priceItems];
                        next[idx] = { ...next[idx], price: e.target.value };
                        setPriceItems(next);
                      }}
                    />
                  </div>
                  <div className="col-1">
                    <button
                      className="btn btn-danger btn-sm"
                      type="button"
                      onClick={() => setPriceItems(priceItems.filter((_, i) => i !== idx))}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
              <button
                className="btn btn-outline-gold btn-sm me-2"
                type="button"
                onClick={() => setPriceItems([...priceItems, { name: 'NUEVO', price: '0' }])}
              >
                + Ítem
              </button>
              <button className="btn btn-gold" type="button" onClick={savePriceList}>
                Guardar lista
              </button>
            </div>
          )}

          {tab === 'tiptap' && (
            <div className="admin-card">
              <h5 style={{ color: '#c5a059' }}>Editor TipTap — descripciones de servicios</h5>
              <p className="text-secondary small">Elige un servicio y edita su descripción con formato (negrita, listas, etc.).</p>
              <div className="mb-3">
                <select
                  className="form-select"
                  value={editServiceId || ''}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    setEditServiceId(id || null);
                    const s = services.find((x) => x.id === id);
                    setEditHtml(s?.description || '');
                  }}
                >
                  <option value="">Selecciona un servicio</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              {editServiceId && (
                <>
                  <TipTapEditor content={editHtml} onChange={setEditHtml} />
                  <button
                    className="btn btn-gold mt-3"
                    type="button"
                    onClick={async () => {
                      const s = services.find((x) => x.id === editServiceId);
                      if (!s) return;
                      try {
                        await updateService(editServiceId, { ...s, description: editHtml });
                        alert('Descripción guardada');
                        loadData();
                      } catch (err) {
                        alert('Error al guardar: ' + (err.response?.data?.error || err.message));
                      }
                    }}
                  >
                    Guardar descripción
                  </button>
                </>
              )}
            </div>
          )}

        </>
      )}
    </div>
  );
}

export default Admin;
