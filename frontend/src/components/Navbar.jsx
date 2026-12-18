import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function Navbar() {
  const { user, logout, isAdmin, isVendedor } = useAuth();
  const { totalItems } = useCart();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`navbar navbar-expand-lg navbar-asere sticky-top ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/">
          <span className="barber-pole" aria-hidden="true" />
          <span>ASERE <span style={{ color: '#f5f5f5' }}>BARBER</span></span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          style={{ borderColor: '#c5a059' }}
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto gap-1 align-items-lg-center">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>Inicio</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/servicios">Servicios</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/productos">Productos</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/lista-precios">Precios</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/reservas">Reservar</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/tetris">Tetris</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link position-relative" to="/carrito">
                Carrito
                {totalItems > 0 && (
                  <span
                    key={totalItems}
                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill cart-badge-pop"
                    style={{ background: '#c5a059', color: '#0c0c0e', fontSize: '0.7rem' }}
                  >
                    {totalItems}
                  </span>
                )}
              </NavLink>
            </li>

            {/* Solo ADMIN ve el panel completo */}
            {isAdmin() && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/admin" style={{ color: '#c5a059' }}>
                  Admin
                </NavLink>
              </li>
            )}

            {/* Vendedor puede ver productos y órdenes (a través de Admin limitado o rutas específicas) */}
            {isVendedor() && !isAdmin() && (
              <li className="nav-item">
                <NavLink className="nav-link" to="/admin" style={{ color: '#c5a059' }}>
                  Panel Vendedor
                </NavLink>
              </li>
            )}

            {user ? (
              <>
                <li className="nav-item">
                  <span className="nav-link" style={{ color: '#c5a059' }}>
                    {user.name}
                    {user.role && (
                      <span className="badge ms-1" style={{ background: '#333', fontSize: '0.65rem' }}>
                        {user.role}
                      </span>
                    )}
                    {user.freeCuts > 0 && (
                      <span className="badge badge-featured ms-1">{user.freeCuts} gratis</span>
                    )}
                  </span>
                </li>
                <li className="nav-item">
                  <button className="btn btn-sm btn-outline-gold" onClick={logout}>Salir</button>
                </li>
              </>
            ) : (
              <li className="nav-item">
                <NavLink className="nav-link" to="/login">Entrar</NavLink>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
