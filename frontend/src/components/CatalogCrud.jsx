import { useState } from 'react';
import {
  createProduct, updateProduct, deleteProduct,
  createService, updateService, deleteService,
} from '../services/api';

const CATEGORIES = [
  { value: 'HAIRCUT', label: 'Corte' },
  { value: 'BEARD', label: 'Barba' },
  { value: 'EYEBROW', label: 'Cejas' },
  { value: 'COMBO', label: 'Combo' },
  { value: 'OTHER', label: 'Otro' },
];

const EMPTY = {
  product: {
    name: '', description: '', brand: '', originCountry: '',
    price: '', stock: 0, imageUrl: '', featured: false, active: true,
  },
  service: {
    name: '', description: '', technicalDetails: '', price: '',
    durationMinutes: 30, category: 'HAIRCUT', imageUrl: '', featured: false, active: true,
  },
};

const API = {
  product: { create: createProduct, update: updateProduct, remove: deleteProduct },
  service: { create: createService, update: updateService, remove: deleteService },
};

const formatPrice = (price) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(price);

/**
- Gestión (crear / editar / eliminar) de productos o servicios.
- kind: 'product' | 'service'
 */
function CatalogCrud({ kind, items, onChanged }) {
  const isProduct = kind === 'product';
  const label = isProduct ? 'producto' : 'servicio';
  const [form, setForm] = useState(EMPTY[kind]);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null); // { type, text }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'stock') {
      const num = Number(value);
      if (value !== '' && (num < 0 || num > 20)) return;
    }
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const reset = () => {
    setForm(EMPTY[kind]);
    setEditingId(null);
  };

  const errorText = (err) => {
    const d = err.response?.data;
    if (err.response?.status === 401 || err.response?.status === 403) {
      return d?.error || 'No tienes permisos. Inicia sesión como administrador.';
    }
    if (d?.error) return d.error;
    if (d?.message) return d.message;
    return 'No se pudo guardar. Revisa los datos.';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);
    const payload = {
      ...form,
      price: Number(form.price),
      ...(isProduct
        ? { stock: Number(form.stock) }
        : { durationMinutes: Number(form.durationMinutes) }),
    };
    if (!(payload.price > 0)) {
      setMsg({ type: 'danger', text: 'El precio debe ser mayor a 0.' });
      return;
    }
    if (isProduct && (payload.stock < 0 || payload.stock > 20)) {
      setMsg({ type: 'danger', text: 'El stock debe estar entre 0 y 20.' });
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await API[kind].update(editingId, payload);
        setMsg({ type: 'success', text: `${label[0].toUpperCase() + label.slice(1)} actualizado.` });
      } else {
        await API[kind].create(payload);
        setMsg({ type: 'success', text: `${label[0].toUpperCase() + label.slice(1)} creado.` });
      }
      reset();
      onChanged();
    } catch (err) {
      setMsg({ type: 'danger', text: errorText(err) });
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({ ...EMPTY[kind], ...item, price: item.price ?? '' });
    setMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleActive = async (item) => {
    try {
      await API[kind].update(item.id, { ...item, active: !item.active });
      onChanged();
    } catch (err) {
      setMsg({ type: 'danger', text: errorText(err) });
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`¿Eliminar ${label} "${item.name}"? Esta acción no se puede deshacer.`)) return;
    try {
      await API[kind].remove(item.id);
      if (editingId === item.id) reset();
      onChanged();
    } catch (err) {
      setMsg({ type: 'danger', text: errorText(err) });
    }
  };

  return (
    <div>
      <div className="admin-card mb-4">
        <h5 style={{ color: '#c5a059' }}>
          {editingId ? `Editando ${label} #${editingId}` : `Agregar ${label} nuevo`}
        </h5>
        {msg && <div className={`alert alert-${msg.type} py-2`}>{msg.text}</div>}
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Nombre *</label>
              <input className="form-control" name="name" value={form.name}
                onChange={handleChange} maxLength={120} required />
            </div>
            <div className="col-md-3">
              <label className="form-label">Precio (CLP) *</label>
              <input className="form-control" type="number" min="1" step="1" name="price"
                value={form.price} onChange={handleChange} required />
            </div>

            {isProduct ? (
              <>
                <div className="col-md-3">
                  <label className="form-label">Stock (máx. 20)</label>
                  <input className="form-control" type="number" min="0" max="20" name="stock"
                    value={form.stock} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Marca</label>
                  <input className="form-control" name="brand" value={form.brand || ''}
                    onChange={handleChange} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">País de origen</label>
                  <input className="form-control" name="originCountry" value={form.originCountry || ''}
                    onChange={handleChange} maxLength={80} />
                </div>
              </>
            ) : (
              <>
                <div className="col-md-3">
                  <label className="form-label">Duración (min) *</label>
                  <input className="form-control" type="number" min="5" max="180" name="durationMinutes"
                    value={form.durationMinutes} onChange={handleChange} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Categoría</label>
                  <select className="form-select" name="category" value={form.category} onChange={handleChange}>
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-8">
                  <label className="form-label">Detalle técnico (máquinas, tijeras, técnica)</label>
                  <input className="form-control" name="technicalDetails" value={form.technicalDetails || ''}
                    onChange={handleChange} maxLength={2000} />
                </div>
              </>
            )}

            <div className="col-12">
              <label className="form-label">URL de la imagen</label>
              <input className="form-control" name="imageUrl" value={form.imageUrl || ''}
                onChange={handleChange} placeholder="https://..." />
            </div>
            <div className="col-12">
              <label className="form-label">Descripción</label>
              <textarea className="form-control" rows="3" name="description" value={form.description || ''}
                onChange={handleChange} maxLength={2000} />
            </div>
            <div className="col-12 d-flex gap-4">
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id={`${kind}-featured`}
                  name="featured" checked={form.featured} onChange={handleChange} />
                <label className="form-check-label" htmlFor={`${kind}-featured`}>Destacado en inicio</label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="checkbox" id={`${kind}-active`}
                  name="active" checked={form.active} onChange={handleChange} />
                <label className="form-check-label" htmlFor={`${kind}-active`}>Visible para clientes</label>
              </div>
            </div>
            <div className="col-12">
              <button className="btn btn-gold me-2" type="submit" disabled={saving}>
                {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : `Agregar ${label}`}
              </button>
              {editingId && (
                <button className="btn btn-outline-gold" type="button" onClick={reset}>
                  Cancelar edición
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      <div className="table-responsive">
        <table className="table table-asere table-hover">
          <thead>
            <tr>
              <th>ID</th><th>Nombre</th>
              {isProduct ? <><th>Marca</th><th>Stock</th></> : <><th>Categoría</th><th>Duración</th></>}
              <th>Precio</th><th>Visible</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} style={it.active ? undefined : { opacity: 0.55 }}>
                <td>{it.id}</td>
                <td>{it.name}</td>
                {isProduct
                  ? <><td>{it.brand || '—'}</td><td>{it.stock}</td></>
                  : <><td>{it.category}</td><td>{it.durationMinutes} min</td></>}
                <td>{formatPrice(it.price)}</td>
                <td>{it.active ? '✓' : '✗'}</td>
                <td>
                  <div className="btn-group btn-group-sm">
                    <button className="btn btn-outline-warning btn-sm" onClick={() => startEdit(it)}>Editar</button>
                    <button className="btn btn-outline-secondary btn-sm" onClick={() => toggleActive(it)}>
                      {it.active ? 'Ocultar' : 'Mostrar'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(it)}>Eliminar</button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan="7" className="text-center text-secondary">No hay {label}s</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CatalogCrud;
