import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatRut, isValidRut, rutForApi } from '../utils/rut';

function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', rut: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === 'rut' ? formatRut(value) : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let res;
      if (isRegister) {
        if (!isValidRut(form.rut)) {
          setError('RUT inválido. Revisa el número y el dígito verificador.');
          setLoading(false);
          return;
        }
        res = await registerUser({ ...form, rut: rutForApi(form.rut) });
      } else {
        res = await loginUser({ email: form.email, password: form.password });
      }
      // Nueva respuesta: { token, user }
      const { token, user } = res.data;
      login(user || res.data, token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al autenticar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="admin-card">
            <h2 className="section-title text-center">
              {isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
            </h2>
            {error && <div className="alert alert-danger">{error}</div>}
            <form onSubmit={handleSubmit}>
              {isRegister && (
                <div className="mb-3">
                  <label className="form-label">Nombre</label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}
              {isRegister && (
                <div className="mb-3">
                  <label className="form-label">RUT *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="rut"
                    placeholder="12.345.678-5"
                    value={form.rut}
                    onChange={handleChange}
                    maxLength={12}
                    required
                  />
                </div>
              )}
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Contraseña</label>
                <input
                  type="password"
                  className="form-control"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  minLength={4}
                  required
                />
              </div>
              <button type="submit" className="btn btn-gold w-100" disabled={loading}>
                {loading ? 'Cargando...' : isRegister ? 'Registrarme' : 'Entrar'}
              </button>
            </form>
            <p className="text-center mt-3 text-secondary">
              {isRegister ? (
                <>
                  ¿Ya tienes cuenta?{' '}
                  <button className="btn btn-link intensiva" style={{ color: '#c5a059' }} onClick={() => setIsRegister(false)}>
                    Inicia sesión
                  </button>
                </>
              ) : (
                <>
                  ¿No tienes cuenta?{' '}
                  <button className="btn btn-link p-0" style={{ color: '#c5a059' }} onClick={() => setIsRegister(true)}>
                    Regístrate
                  </button>
                </>
              )}
            </p>
            <div className="mt-3 p-2 border rounded text-secondary" style={{ fontSize: '0.8rem' }}>
              <strong>Usuarios de prueba:</strong><br/>
              Admin: admin@asere.cl / admin123<br/>
              Vendedor: vendedor@asere.cl / vendedor123
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
