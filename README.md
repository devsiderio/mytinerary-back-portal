# MyTinerary API

API REST de MyTinerary: ciudades, itinerarios y actividades de viaje, con usuarios y autenticación con JWT.

- **Demo del frontend:** [https://mytinerary-portal.vercel.app](https://mytinerary-portal.vercel.app)
- **Repositorio del frontend:** [devsiderio/mytinerary-portal](https://github.com/devsiderio/mytinerary-portal)
- **API deployada:** [https://mytinerary-devsiderio.onrender.com/api/](https://mytinerary-devsiderio.onrender.com/api/)

## Tecnologías

- TypeScript 6.0.3 estricto sobre Node.js 20.19 o superior (ESM, `NodeNext`)
- Express 5
- MongoDB + Mongoose 9
- Autenticación con JSON Web Tokens (`jsonwebtoken` 9 + `passport-jwt`)
- bcrypt 6 para contraseñas, Joi 18 para validación
- CORS configurable, dotenv 18 y morgan
- `tsx` solo en desarrollo, pruebas y scripts; `tsc` compila a `dist/` para producción

Todas las dependencias son de software libre con licencias permisivas (MIT y similares).

## Puesta en marcha

Requisitos: Node.js 20.19+ y una base MongoDB accesible.

```bash
git clone https://github.com/devsiderio/mytinerary-back-portal.git
cd mytinerary-back-portal
npm install
cp .env.example .env
# completar LINK_DB y SECRET_KEY en .env
npm run dev
```

El servidor escucha en `http://localhost:8080` por defecto.

### Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto del servidor (por defecto `8080`) |
| `LINK_DB` | Cadena de conexión de MongoDB (obligatoria) |
| `SECRET_KEY` | Clave para firmar los tokens JWT (obligatoria) |
| `CORS_ORIGINS` | Orígenes del navegador permitidos, separados por coma. Por defecto `http://localhost:5173,https://mytinerary-portal.vercel.app` |
| `TEST_MONGO_URL` | Solo para pruebas de integración: URL de una MongoDB de prueba. Si no está, esas pruebas se saltean |

El servidor no arranca si faltan `LINK_DB` o `SECRET_KEY`.

### Scripts

| Comando | Qué hace |
|---------|----------|
| `npm run dev` | Desarrollo con `tsx watch` |
| `npm run typecheck` | Chequeo de tipos con `tsc --noEmit` |
| `npm run build` | Compila TypeScript a `dist/` |
| `npm start` | Producción: `node ./dist/bin/www.js` |
| `npm test` | Pruebas con el runner de Node y `tsx` |
| `npm run admin -- correo@ejemplo.com` | Da rol `admin` a un usuario registrado |
| `npm run users`, `cities`, `itineraries`, `activities` | Cargan datos de ejemplo en MongoDB |

## Seguridad

- Las lecturas (ciudades, itinerarios, actividades y perfiles públicos) son públicas.
- Crear, editar o borrar recursos requiere un token JWT válido con rol `admin`; el rol `user` recibe `403`. Las rutas de escritura sin token responden `401`.
- Las respuestas de usuarios nunca incluyen contraseñas ni mails.
- Los tokens JWT vencen a las 24 horas; el frontend los renueva con `POST /api/auth/token` mientras la sesión esté activa.
- Validación de entrada con Joi en registro e inicio de sesión; las actualizaciones solo aceptan campos permitidos y los errores de creación no exponen detalles internos.
- Las búsquedas escapan expresiones regulares y el manejador de errores no expone detalles internos.
- CORS restringido a `CORS_ORIGINS`; `x-powered-by` desactivado.
- Limitación conocida: el cierre de sesión elimina el token del cliente, pero un JWT robado sigue siendo válido hasta su vencimiento (máximo 24 horas) porque no hay lista de revocación del lado del servidor.

### Rol admin

Los usuarios nuevos se crean con rol `user`. Para habilitar las escrituras:

```bash
npm run admin -- correo@ejemplo.com
```

### Endpoints principales

| Método | Ruta | Acceso |
|--------|------|--------|
| `POST` | `/api/auth/signup` | Público |
| `POST` | `/api/auth/signin` | Público |
| `POST` | `/api/auth/token` | Token JWT |
| `POST` | `/api/auth/signout` | Token JWT |
| `GET` | `/api/cities`, `/api/cities/carousel`, `/api/cities/:city_id` | Público |
| `POST`, `PUT`, `DELETE` | `/api/cities` | Admin |
| `GET` | `/api/itineraries` | Público |
| `POST`, `PUT`, `DELETE` | `/api/itineraries` | Admin |
| `GET` | `/api/activities`, `/api/activities/:id` | Público |
| `POST`, `PUT`, `DELETE` | `/api/activities` | Admin |
| `GET` | `/api/users`, `/api/users/:user_id` | Público (sin mails ni contraseñas) |
| `PUT`, `DELETE` | `/api/users` | Admin |

## Modelos

| Recurso | Campos principales |
|---------|--------------------|
| **User** | `name`, `lastName`, `mail`, `photo`, `country`, `password` (hash bcrypt), `role` (`user` / `admin`) |
| **City** | `country`, `foundation`, `population`, `photo`, `city`, `description`, `smalldescription`, `featuredLocation`, `admin_id` |
| **Itinerary** | `name`, `city_id`, `price`, `duration`, `tags`, `photo` |
| **Activity** | `name`, `photo`, `itinerary_id` |

## Pruebas

```bash
npm test
```

Son 20 pruebas:

- 13 unitarias/de API sin base de datos (protección de escrituras, validación, CORS, manejo de errores, rol admin, modelo User, bcrypt).
- 7 de integración contra MongoDB: registro, login, JWT de 24 h, rol admin, CRUD de ciudad, itinerario y actividad, edición y borrado de usuarios solo para admin, errores genéricos de validación de Mongoose, respuestas públicas sin datos sensibles y ejecución de los 4 seeds + `make-admin` con conteos esperados (3 usuarios, 16 ciudades, 18 itinerarios, 54 actividades). Se ejecutan si `TEST_MONGO_URL` está definida; en CI se usa un servicio `mongo:8` de GitHub Actions. Localmente:

```bash
TEST_MONGO_URL=mongodb://127.0.0.1:27017/mytinerary_test npm test
```

## Estructura

```
app.ts              middlewares, CORS y rutas /api
bin/www.ts          arranque: valida entorno, conecta MongoDB y levanta el servidor
config/env.ts       lectura validada de variables de entorno
controllers/        lógica por recurso (activities, auth, cities, itineraries, users)
middlewares/        auth, validación, passport, errores
models/             esquemas Mongoose y datos de ejemplo
routes/             definición de rutas públicas y protegidas
schemas/            validaciones Joi
scripts/            utilidades (make-admin)
types/              augmentation de Express (req.user, req.token)
utils/pickFields.ts selección de campos permitidos
test/               pruebas de API e integración
```

## Deploy en Render

Variables: `LINK_DB`, `SECRET_KEY` y `CORS_ORIGINS` (Render define `PORT`).

- **Build Command:** `npm ci && npm run build`
- **Start Command:** `npm start`

El build compila a `dist/`; si el servicio de Render no ejecuta el build, `npm start` falla porque `dist/` no existe.

## Autor y licencia

- Mariano J. Portal [@devsiderio](https://github.com/devsiderio)
- Licencia [MIT](./LICENSE)
