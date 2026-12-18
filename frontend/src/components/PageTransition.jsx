import { useLocation } from 'react-router-dom';

/** Reproduce una animación de entrada cada vez que cambia la ruta. */
function PageTransition({ children }) {
  const { pathname } = useLocation();
  return <div key={pathname} className="page-enter">{children}</div>;
}

export default PageTransition;
