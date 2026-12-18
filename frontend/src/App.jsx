import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Services from './pages/Services';
import Products from './pages/Products';
import ServiceDetail from './pages/ServiceDetail';
import ProductDetail from './pages/ProductDetail';
import Reservas from './pages/Reservas';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Tetris from './pages/Tetris';
import ListaPrecios from './pages/ListaPrecios';
import Carrito from './pages/Carrito';
import VideoBackground from './components/VideoBackground';
import PageTransition from './components/PageTransition';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <VideoBackground />
          <div className="app-content">
            <Navbar />
            <PageTransition>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/servicios" element={<Services />} />
              <Route path="/servicios/:id" element={<ServiceDetail />} />
              <Route path="/productos" element={<Products />} />
              <Route path="/productos/:id" element={<ProductDetail />} />
              <Route path="/lista-precios" element={<ListaPrecios />} />
              <Route path="/reservas" element={<Reservas />} />
              <Route path="/carrito" element={<Carrito />} />
              <Route path="/tetris" element={<Tetris />} />
              <Route path="/login" element={<Login />} />
              {/* Admin solo por URL: /admin */}
              <Route path="/admin" element={<Admin />} />
              <Route
                path="*"
                element={
                  <div className="container py-5 text-center">
                    <h1 style={{ color: '#c5a059' }}>404</h1>
                    <p className="text-secondary">Página no encontrada</p>
                  </div>
                }
              />
            </Routes>
            </PageTransition>
            <footer className="footer-asere">
              <div className="container">
                <p className="mb-0">
                  © 2026 Asere BarberShop — DSY1104 · DuocUC · 3 microservicios + MySQL
                </p>
              </div>
            </footer>
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;