# MyTinerary API

API REST de MyTinerary: ciudades, itinerarios y actividades de viaje, con usuarios y autenticación con JWT.

- **Demo del frontend:** [https://mytinerary-portal.vercel.app](https://mytinerary-portal.vercel.app)
- **Repositorio del frontend:** [devsiderio/mytinerary-portal](https://github.com/devsiderio/mytinerary-portal)
- **API deployada:** [https://mytinerary-devsiderio.onrender.com/api/](https://mytinerary-devsiderio.onrender.com/api/)

## Tecnologías

- Node.js 20.19 o superior + Express 5
- MongoDB + Mongoose 9
- Autenticación con JSON Web Tokens (`jsonwebtoken` 9 + `passport-jwt`)
- bcrypt 6 para contraseñas, Joi 18 para validación
- CORS configurable, dotenv 18 y morgan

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

El servidor no arranca si faltan `LINK_DB` o `SECRET_KEY`.

### Scripts

| Comando | Qué hace |
|---------|----------|
| `npm run dev` | Desarrollo con `node --watch` |
| `npm start` | Producción con Node |
| `npm test` | Pruebas con el runner integrado de Node |
| `npm run admin -- correo@ejemplo.com` | Da rol `admin` a un usuario registrado |
| `npm run users`, `cities`, `itineraries`, `activities` | Cargan datos de ejemplo en MongoDB |

## Seguridad

- Las lecturas (ciudades, itinerarios, actividades y perfiles públicos) son públicas.
- Crear, editar o borrar recursos requiere un token JWT válido con rol `admin`; el rol `user` recibe `403`. Las rutas de escritura sin token responden `401`.
- Las respuestas de usuarios nunca incluyen contraseñas ni mails.
- Validación de entrada con Joi en registro e inicio de sesión; las actualizaciones solo aceptan campos permitidos (no se puede cambiar el rol ni la contraseña por la API).
- Las búsquedas escapan expresiones regulares y el manejador de errores no expone detalles internos.
- CORS restringido a `CORS_ORIGINS`; `x-powered-by` desactivado.
- Limitación conocida: el cierre de sesión elimina el token del cliente, pero un JWT sigue siendo válido hasta su vencimiento (7 días) porque no hay lista de revocación del lado del servidor.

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

Son 13 pruebas con `node:test` que no necesitan MongoDB: protegen las escrituras sin token, validación de registro, CORS, ocultamiento de errores internos, rol admin, modelo User y bcrypt. Las operaciones reales contra MongoDB y el login completo no están cubiertos por estas pruebas.

## Estructura

```
bin/www.js          arranque: valida entorno, conecta MongoDB y levanta el servidor
app.js              middlewares, CORS y rutas /api
routes/             definición de rutas públicas y protegidas
controllers/        lógica por recurso (activities, auth, cities, itineraries, users)
middlewares/        auth, validación, passport, errores
models/             esquemas Mongoose y datos de ejemplo
schemas/            validaciones Joi
scripts/            utilidades (make-admin)
test/               pruebas de integración livianas
```

## Deploy

En Render (o cualquier hosting de Node) configurar `LINK_DB`, `SECRET_KEY`, `CORS_ORIGINS` y dejar que la plataforma defina `PORT`. Comando de inicio: `npm start`.

## Autor y licencia

- Mariano J. Portal [@devsiderio](https://github.com/devsiderio)
- Licencia [MIT](./LICENSE)
