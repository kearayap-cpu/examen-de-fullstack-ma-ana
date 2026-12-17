# Asere BarberShop – Frontend

Frontend React + Vite conectado a la API Spring Boot de Asere BarberShop.

## Requisitos

- Node.js 18+
- Backend corriendo en `http://localhost:8080`

## Instalación y ejecución

```bash
cd asere-barbershop-frontend
npm install
npm run dev
```

Abre: **http://localhost:5173**

## Páginas

| Ruta          | Descripción                          |
|---------------|--------------------------------------|
| `/`           | Home con servicios y productos destacados |
| `/servicios`  | Catálogo de servicios con filtros    |
| `/productos`  | Catálogo de productos                |
| `/reservas`   | Formulario de reserva de citas       |
| `/admin`      | Panel de administración              |

## Tecnologías

- React 18
- Vite
- React Router DOM v6
- Axios
- Bootstrap 5
- Tema industrial (negro mate + dorado)

## Estructura

```
src/
├── components/   → Navbar
├── pages/        → Home, Services, Products, Reservas, Admin
├── services/     → api.js (Axios)
└── styles/       → theme.css
```
