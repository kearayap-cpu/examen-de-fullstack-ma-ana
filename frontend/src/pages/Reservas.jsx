import { useEffect, useState } from 'react';
import { getServices, getBarbers, createAppointment } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { COMUNAS } from '../data/comunas';

// Genera slots de 8:00 a 18:00 cada 30 min
const TIME_SLOTS = [];
for (let h = 8; h <= 17; h++) {
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:00`);
  TIME_SLOTS.push(`${String(h).padStart(2, '0')}:30`);
}
TIME_SLOTS.push('18:00');

function Reservas() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Persist form in localStorage so it doesn't reset on navigation
  const [form, setForm] = useState(() => {
    const saved = localStorage.getItem('asere_reserva_form');
    if (saved) {
      try { return { commune: '', ...JSON.parse(saved) }; } catch { /* ignore */ }
    }
    return {
      clientName: user?.name || '',
      clientEmail: user?.email || '',
      clientPhone: '',
      commune: '',
      barberId: '',
      serviceId: '',
      date: '',
      time: '',
      paymentMethod: 'LOCAL',
      notes: '',
      useFreeCut: false,
    };
  });

  useEffect(() => {
    localStorage.setItem('asere_reserva_form', JSON.stringify(form));
  }, [form]);

  useEffect(() => {
    Promise.all([getServices(), getBarbers()])
      .then(([sRes, bRes]) => {
        setServices(sRes.data);
        setBarbers(bRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  // Solo permite seleccionar Lunes (1) a Viernes (5)
  const isWeekday = (dateStr) => {
    if (!dateStr) return true;
    const day = new Date(dateStr + 'T12:00:00').getDay();
    return day >= 1 && day <= 5;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isWeekday(form.date)) {
      setError('Solo se atienden de Lunes a Viernes.');
      return;
    }
    if (!form.commune) {
      setError('Selecciona la comuna desde la que vienes.');
      return;
    }
    if (!form.time) {
      setError('Selecciona una hora.');
      return;
    }

    setSubmitting(true);
    try {
      const appointmentDateTime = `${form.date}T${form.time}:00`;
      const payload = {
        clientName: form.clientName,
        clientEmail: form.clientEmail || null,
        clientPhone: form.clientPhone,
        commune: form.commune,
        barberId: Number(form.barberId),
        serviceId: Number(form.serviceId),
        appointmentDateTime,
        paymentMethod: form.useFreeCut ? 'LOCAL' : form.paymentMethod,
        notes: form.useFreeCut
          ? `[CORTE GRATIS] ${form.notes || ''}`.trim()
          : form.notes,
      };

      await createAppointment(payload);
      setSuccess(true);
      localStorage.removeItem('asere_reserva_form');
      setForm({
        clientName: user?.name || '',
        clientEmail: user?.email || '',
        clientPhone: '',
        commune: '',
        barberId: '',
        serviceId: '',
        date: '',
        time: '',
        paymentMethod: 'LOCAL',
        notes: '',
        useFreeCut: false,
      });
    } catch (err) {
      console.error(err);
      const data = err.response?.data;
      let msg = 'Error al crear la reserva. Revisa los datos.';
      if (typeof data === 'string') msg = data;
      else if (data?.error) msg = data.error;
      else if (data?.message) msg = data.message;
      else if (err.message) msg = err.message;
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Fecha mínima = hoy
  const today = new Date().toISOString().split('T')[0];

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning"></div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="section-title">Reservar Cita</h1>
      <p className="text-secondary mb-4">
        Atención de <strong>Lunes a Viernes</strong>, de <strong>8:00 a 18:00</strong>.
      </p>

      {success && (
        <div className="alert alert-success">
          ¡Reserva creada con éxito! Te esperamos en la barbería.
        </div>
      )}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="admin-card">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Nombre completo *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="clientName"
                    value={form.clientName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Teléfono *</label>
                  <input
                    type="tel"
                    className="form-control"
                    name="clientPhone"
                    value={form.clientPhone}
                    onChange={handleChange}
                    placeholder="+56912345678"
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    name="clientEmail"
                    value={form.clientEmail}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">¿De qué comuna vienes? *</label>
                  <select
                    className="form-select"
                    name="commune"
                    value={form.commune}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecciona tu comuna</option>
                    {COMUNAS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Barbero *</label>
                  <select
                    className="form-select"
                    name="barberId"
                    value={form.barberId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecciona un barbero</option>
                    {barbers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} {b.specialty ? `– ${b.specialty}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Servicio *</label>
                  <select
                    className="form-select"
                    name="serviceId"
                    value={form.serviceId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecciona un servicio</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} – ${Number(s.price).toLocaleString('es-CL')}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label">Fecha * (Lun–Vie)</label>
                  <input
                    type="date"
                    className="form-control"
                    name="date"
                    value={form.date}
                    min={today}
                    onChange={handleChange}
                    required
                  />
                  {form.date && !isWeekday(form.date) && (
                    <small className="text-danger">Solo Lunes a Viernes</small>
                  )}
                </div>
                <div className="col-md-3">
                  <label className="form-label">Hora *</label>
                  <select
                    className="form-select"
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Elige hora</option>
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Modalidad de pago *</label>
                  <select
                    className="form-select"
                    name="paymentMethod"
                    value={form.paymentMethod}
                    onChange={handleChange}
                    disabled={form.useFreeCut}
                  >
                    <option value="LOCAL">Pagar en el Local (Efectivo/Débito)</option>
                    <option value="ONLINE">Pagar Online (Tarjeta/Webpay)</option>
                  </select>
                </div>
                {user && user.freeCuts > 0 && (
                  <div className="col-12">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        name="useFreeCut"
                        id="useFreeCut"
                        checked={form.useFreeCut}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="useFreeCut" style={{ color: '#c5a059' }}>
                        Usar 1 corte gratis (tienes {user.freeCuts})
                      </label>
                    </div>
                  </div>
                )}
                <div className="col-12">
                  <label className="form-label">Notas (opcional)</label>
                  <textarea
                    className="form-control"
                    name="notes"
                    rows="2"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Ej: Prefiero fade bajo..."
                  ></textarea>
                </div>
                <div className="col-12">
                  <button
                    type="submit"
                    className="btn btn-gold btn-lg w-100"
                    disabled={submitting || (form.date && !isWeekday(form.date))}
                  >
                    {submitting ? 'Enviando...' : 'Confirmar Reserva'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Reservas;
