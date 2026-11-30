# Aromatch

Plataforma web de descubrimiento, catálogo olfativo, pirámides olfativas, reseñas y recomendaciones personalizadas de perfumes, con asistente conversacional (**AromaBot**) y canal de consultas de compra directa mediante **WhatsApp**.

> **Nota del Proyecto:** Aromatch es una plataforma de descubrimiento y comunidad olfativa; las solicitudes de compra o asesoría personalizada se canalizan directamente vía WhatsApp con el equipo asesor, sin intermediar pasarelas de pago ni inventario automatizado en el backend.

---

## Arquitectura del Proyecto

```text
aromatch/
├── backend/                       # API REST en Django 5.2 + Django REST Framework + SimpleJWT
│   ├── catalog/                   # Marcas, notas olfativas, perfumes y pirámides olfativas
│   ├── favorites/                 # Colección de perfumes favoritos por usuario
│   ├── reviews/                   # Calificaciones (1 a 5 estrellas) y reseñas comunitarias
│   ├── recommendations/           # Preferencias olfativas y motor de recomendaciones por similitud
│   ├── users/                     # Autenticación JWT (con blacklist), perfiles y gestión de admins
│   ├── config/                    # Configuración global de Django, CORS, WhiteNoise y Render
│   ├── build.sh                   # Script de compilación y recolección de estáticos en Render
│   ├── requirements.txt           # Dependencias de Python (Django, DRF, psycopg2-binary, dj-database-url, gunicorn)
│   ├── .env.example               # Plantilla de variables de entorno para backend local y Supabase
│   └── manage.py
├── frontend/                      # Aplicación SPA en React 18 + Vite 6 + React Router v6 + Axios
│   ├── src/
│   │   ├── components/            # Componentes modulares y reutilizables
│   │   │   ├── chatbot/           # Asesor virtual AromaBot (ChatBot.jsx, ChatBot.css)
│   │   │   ├── common/            # Botones, modales, loaders, badges y WhatsAppPurchaseButton.jsx
│   │   │   ├── layout/            # Navbar, Footer y barras de navegación
│   │   │   ├── perfumes/          # PerfumeCard.jsx, OlfactoryPyramid.jsx, filtros de catálogo
│   │   │   ├── reviews/           # Tarjetas de reseña y formularios de calificación
│   │   │   └── recommendations/   # RecommendationCard.jsx y selectores de notas
│   │   ├── context/               # AuthContext (JWT) y FavoritesContext (sincronización global)
│   │   ├── hooks/                 # Custom hooks (useAuth, useFavorites)
│   │   ├── layouts/               # MainLayout (con AromaBot) y AdminLayout (panel administrativo)
│   │   ├── pages/                 # Páginas públicas, de usuario y de administración
│   │   │   ├── Home/              # Landing page editorial, destacados y notas populares
│   │   │   ├── Catalog/           # Catálogo con búsqueda, ordenamiento y filtros facetados
│   │   │   ├── PerfumeDetail/     # Ficha olfativa completa, pirámide, reseñas y botón WhatsApp
│   │   │   ├── Favorites/         # Colección personal de fragancias guardadas
│   │   │   ├── Recommendations/   # Descubrimiento personalizado según notas preferidas
│   │   │   ├── Preferences/       # Configuración de notas olfativas predilectas
│   │   │   ├── Login/ Register/   # Formularios de autenticación y registro
│   │   │   ├── Profile/           # Información de cuenta y gestión de reseñas propias
│   │   │   └── Admin/             # Dashboard, gestión de perfumes, marcas, notas y administradores
│   │   ├── services/              # Cliente Axios centralizado con interceptores JWT y servicios por módulo
│   │   ├── styles/                # CSS3 estructurado (global.css con diseño editorial y paleta de lujo)
│   │   └── utils/                 # Constantes, validadores, formateadores y fallbacks visuales SVG
│   ├── .env.example               # Plantilla de variables de entorno para frontend
│   ├── package.json
│   └── vite.config.js
└── docs/
    └── API_BACKEND.md             # Contrato técnico completo de los 33 endpoints REST
```

---

## Funcionalidades Destacadas

### 1. AromaBot (Asesor Virtual de Perfumería)
- Asistente conversacional flotante disponible en todas las vistas públicas de Aromatch.
- Lógica 100% frontend en JavaScript, rápida y sin latencia de APIs externas.
- Respuestas especializadas sobre:
  - **Familias olfativas:** Cítrica, Floral, Amaderada, Oriental/Ámbar, Chipre, Fougère, Gourmand, Acuática.
  - **Notas olfativas:** Fases de evaporación y características.
  - **Concentraciones:** Diferencias entre Eau de Cologne, Eau de Toilette (EDT), Eau de Parfum (EDP) y Parfum / Extrait.
  - **Consejos de aplicación y fijación:** Zonas de pulso, hidratación de la piel y conservación del frasco.
  - **Orientación de elección:** Recomendaciones según ocasión, clima o estación del año.
- Interfaz elegante con transacciones suaves, accesos directos (*quick prompt pills*) y reconocimiento contextual por palabras clave.

### 2. Contacto y Compra Directa vía WhatsApp
- Cada tarjeta de perfume en el catálogo y recomendaciones cuenta con el botón **"Consultar compra"**.
- Emplea WhatsApp Click to Chat mediante enlaces directos (`https://wa.me/56994707170?text=...`).
- Genera un mensaje dinámico preconfigurado con el nombre del perfume consultado:
  > *"Hola, estoy interesado en comprar el perfume [NOMBRE]. ¿Me podrían entregar más información?"*
- Codificado de forma segura con `encodeURIComponent` y apertura en pestaña independiente (`target="_blank"`, `rel="noopener noreferrer"`).

### 3. Motor de Recomendaciones y Pirámide Olfativa
- Algoritmo en backend que calcula el puntaje de coincidencia (*match score*) entre las notas preferidas del usuario y las notas presentes en las fases de Salida (*Top*), Corazón (*Heart*) y Fondo (*Base*) de cada perfume.
- Visualización interactiva de la pirámide olfativa por capas con insignia de intensidad y duración estimada.

### 4. Panel de Administración Independiente (`/admin`)
- Módulo SPA exclusivo para usuarios con privilegios (`is_staff` / `is_superuser`).
- Gestión integral CRUD para catálogo de fragancias, marcas comerciales y notas olfativas.
- Control y creación de nuevos administradores (restringido a superusuarios).
- Métricas y estadísticas en tiempo real del catálogo y comunidad.

---

## Configuración y Ejecución Local

### 1. Backend (Django + Supabase / PostgreSQL)

1. **Abrir terminal en `backend/` y activar el entorno virtual:**
   ```powershell
   cd backend
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

2. **Configurar variables de entorno (`backend/.env`):**
   Copia `backend/.env.example` a `backend/.env` y define los parámetros de conexión:
   ```env
   SECRET_KEY=tu_clave_secreta_django
   DEBUG=True
   ALLOWED_HOSTS=localhost,127.0.0.1
   CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000

   # Credenciales Supabase PostgreSQL
   DB_NAME=postgres
   DB_USER=postgres.[tu_project_ref]
   DB_PASSWORD=tu_password_supabase
   DB_HOST=aws-0-[region].pooler.supabase.com
   DB_PORT=6543
   ```

3. **Verificar migraciones y cargar catálogo base:**
   ```powershell
   python manage.py check
   python manage.py migrate
   python manage.py seed_catalog
   ```

4. **Crear usuario administrador:**
   ```powershell
   python manage.py createsuperuser
   ```

5. **Iniciar el servidor de desarrollo (`http://127.0.0.1:8000`):**
   ```powershell
   python manage.py runserver
   ```

---

### 2. Frontend (React + Vite)

1. **Abrir terminal en `frontend/` e instalar dependencias:**
   ```powershell
   cd frontend
   npm install
   ```

2. **Configurar variables de entorno (`frontend/.env`):**
   ```env
   VITE_API_URL=http://127.0.0.1:8000/api
   ```

3. **Iniciar servidor de desarrollo (`http://localhost:5173`):**
   ```powershell
   npm run dev
   ```

4. **Compilar para producción:**
   ```powershell
   npm run build
   ```

---

## Despliegue en Producción

| Capa | Plataforma | URL / Host | Notas de Configuración |
| :--- | :--- | :--- | :--- |
| **Backend** | [Render](https://render.com) | `https://aromatch-app.onrender.com/api` | Web Service Python, Gunicorn + WhiteNoise, build con `bash build.sh` |
| **Frontend** | [Vercel](https://vercel.com) | `https://*.vercel.app` | Framework Vite, variable `VITE_API_URL` requerida al compilar |
| **Base de Datos** | [Supabase](https://supabase.com) | `pooler.supabase.com:6543` | PostgreSQL 15+ con connection pooler en modo transacción y SSL |

> **Importante para Render (Free Tier):** Tras 15 minutos sin tráfico, el servidor entra en suspensión (*cold start*). El frontend incluye un interceptor de error amigable que invita a reintentar tras unos segundos mientras el contenedor se reactiva.

---

## Rutas del Frontend y Endpoints Conectados (33 Rutas API)

| Ruta en React | Vista | Acceso | Endpoints Consumidos |
| :--- | :--- | :---: | :--- |
| `/` | Inicio (`HomePage`) | Público | `GET /api/catalog/perfumes/`, `GET /api/catalog/notes/` |
| `/catalogo` | Catálogo (`CatalogPage`) | Público | `GET /api/catalog/perfumes/`, `GET /api/catalog/brands/`, `GET /api/catalog/notes/` |
| `/perfume/:id` | Detalle (`PerfumeDetailPage`) | Público / Mixto | `GET /api/catalog/perfumes/{id}/`, `GET /api/reviews/perfume/{id}/`, `POST/PATCH/DELETE /api/reviews/`, `POST/DELETE /api/favorites/` |
| `/favoritos` | Favoritos (`FavoritesPage`) | Protegido (`JWT`) | `GET /api/favorites/`, `DELETE /api/favorites/{id}/`, `DELETE /api/favorites/perfume/{perfume_id}/` |
| `/recomendaciones` | Recomendaciones (`RecommendationsPage`) | Protegido (`JWT`) | `GET /api/recommendations/` |
| `/preferencias` | Preferencias (`PreferencesPage`) | Protegido (`JWT`) | `GET /api/recommendations/preferences/`, `POST /api/recommendations/preferences/`, `DELETE /api/recommendations/preferences/{id}/`, `GET /api/catalog/notes/` |
| `/login` | Iniciar Sesión (`LoginPage`) | Público | `POST /api/users/login/`, `GET /api/users/me/` |
| `/registro` | Registro (`RegisterPage`) | Público | `POST /api/users/register/`, `POST /api/users/login/` |
| `/perfil` | Mi Perfil (`ProfilePage`) | Protegido (`JWT`) | `GET /api/users/me/`, `PATCH /api/users/me/`, `GET /api/reviews/my-reviews/`, `POST /api/users/logout/` |
| `/admin` | Dashboard Admin (`AdminDashboardPage`) | Admin (`is_staff`) | `GET /api/users/admin/stats/` |
| `/admin/perfumes` | Gestión Perfumes (`AdminPerfumesPage`) | Admin (`is_staff`) | `GET/POST/PATCH/DELETE /api/catalog/perfumes/`, `GET /api/catalog/brands/`, `GET /api/catalog/notes/` |
| `/admin/marcas` | Gestión Marcas (`AdminBrandsPage`) | Admin (`is_staff`) | `GET/POST/PATCH/DELETE /api/catalog/brands/` |
| `/admin/notas` | Gestión Notas (`AdminNotesPage`) | Admin (`is_staff`) | `GET/POST/PATCH/DELETE /api/catalog/notes/` |
| `/admin/administradores` | Gestión Admins (`AdminUsersPage`) | Superadmin (`is_superuser`) | `GET /api/users/admins/`, `POST /api/users/admins/` |

---

## Documentación Técnica de la API

Para consultar los contratos de solicitud, respuestas en formato JSON, parámetros de consulta y políticas de permisos de cada endpoint, revisa:
👉 [`docs/API_BACKEND.md`](docs/API_BACKEND.md)
