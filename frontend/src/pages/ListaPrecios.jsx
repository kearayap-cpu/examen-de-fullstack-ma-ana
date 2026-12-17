import { useEffect, useState } from 'react';

const DEFAULT_ITEMS = [
  { name: 'CORTE', price: '10.000' },
  { name: 'CORTE ADULTO MAYOR', price: '15.000' },
  { name: 'BARBA', price: '10.000' },
  { name: 'CORTE Y BARBA', price: '15.000' },
  { name: 'PERFILADO CEJAS', price: '5.000' },
  { name: 'COMBO VIP', price: '22.000' },
];

function ListaPrecios() {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('asere_price_list') || 'null') || DEFAULT_ITEMS;
    } catch { return DEFAULT_ITEMS; }
  });
  const [title, setTitle] = useState(() => localStorage.getItem('asere_price_title') || 'ASERE BARBER');

  useEffect(() => {
    localStorage.setItem('asere_price_list', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('asere_price_title', title);
  }, [title]);

  return (
    <div className="container py-5 d-flex justify-content-center">
      <div
        className="price-poster"
        style={{
          maxWidth: 420,
          width: '100%',
          background: '#111',
          border: '8px solid transparent',
          borderImage: 'repeating-linear-gradient(45deg, #fff 0 10px, #222 10px 20px) 8',
          padding: '2rem 1.5rem',
          textAlign: 'center',
          boxShadow: '0 0 40px rgba(197,160,89,0.15)',
        }}
      >
        <p style={{ fontFamily: 'Georgia, serif', color: '#c5a059', margin: 0, fontSize: '1.1rem' }}>
          Barbería
        </p>
        <h1
          style={{
            fontFamily: 'Oswald, sans-serif',
            color: '#fff',
            fontSize: '2.4rem',
            letterSpacing: '0.08em',
            margin: '0.3rem 0 0.8rem',
          }}
        >
          {title}
        </h1>
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💈</div>
        <div
          style={{
            display: 'inline-block',
            background: '#c41e3a',
            color: '#fff',
            padding: '0.35rem 1.5rem',
            fontWeight: 700,
            letterSpacing: '0.1em',
            marginBottom: '1.5rem',
            transform: 'skewX(-6deg)',
          }}
        >
          LISTA DE PRECIOS
        </div>

        <div style={{ textAlign: 'left' }}>
          {items.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                color: '#f5f5f5',
                fontFamily: 'Oswald, sans-serif',
                fontSize: '1.05rem',
                letterSpacing: '0.04em',
                marginBottom: '0.85rem',
                borderBottom: '1px dotted #444',
                paddingBottom: '0.35rem',
              }}
            >
              <span>{item.name}</span>
              <span style={{ color: '#c5a059', whiteSpace: 'nowrap' }}>$ {item.price}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ListaPrecios;
export { DEFAULT_ITEMS };
