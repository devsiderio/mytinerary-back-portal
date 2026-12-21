# DECISIONES.md — MyTinerary API

## Decisiones

- **Licencia MIT (permisiva)**: elegida por el autor para todo el proyecto; permite usar, copiar y modificar el código manteniendo el aviso de copyright.
- **Lecturas públicas y escrituras solo para admin**: las escrituras de ciudades, itinerarios, actividades y usuarios requieren JWT con rol `admin`. Los usuarios nuevos tienen rol `user` por defecto. El rol se asigna con `npm run admin -- correo@ejemplo.com`.
- **Sin datos sensibles en respuestas**: nunca se devuelven `password` (ni hashes) ni `mail` en listados públicos. `POST /api/users/signup` se eliminó porque duplicaba `/api/auth/signup` sin validación.
- **CORS por variable de entorno**: `CORS_ORIGINS` lista los orígenes permitidos (por defecto el frontend de Vercel y `localhost:5173`). Los previews locales en otros puertos quedan bloqueados hasta agregarlos.
- **Errores genéricos**: el manejador central devuelve `Internal server error` en 500 y `Invalid request` en errores 4xx, sin exponer detalles internos.
- **Validación y whitelist**: Joi valida registro e inicio de sesión (incluido formato de email); las actualizaciones usan listas de campos permitidos para evitar cambiar rol, contraseña o campos internos.
- **Node `--watch` en lugar de nodemon**: reduce dependencias y la auditoría queda en 0 vulnerabilidades.
- **Pruebas con `node:test`**: sin dependencias extra y sin necesidad de MongoDB; cubren seguridad y validaciones. La integración real con MongoDB se verifica a mano o en deploy.
- **Vistas EJS eliminadas**: la API es solo REST; se quitaron plantillas, estáticos y utilidades del generador de Express.

## Lecciones

- `buffer-equal-constant-time` (dependencia transitiva de `jsonwebtoken` 9.0.2) rompía el arranque en Node 26; la solución fue subir a `jsonwebtoken` 9.0.3 (que además usa `jws` 4 con el aviso de seguridad corregido).
- El manejador de errores no debe devolver `err.message`: filtraba detalles de Mongo/autenticación.
- Escapar el texto de búsqueda antes de `new RegExp` evita errores 500 y expresiones regulares maliciosas desde el cliente.
- `mongoose.connect` antes de escuchar el servidor evita que la API parezca disponible con la base caída.

## Pendientes y dudas

- El logout es stateless: el token sigue válido hasta vencer (7 días). Si hiciera falta revocación real, agregar lista negra en base o reducir el tiempo de expiración.
- No hay pruebas automáticas de integración contra MongoDB (login completo, CRUD con admin). Evaluar `mongodb-memory-server` o un Mongo de prueba en CI.
- Los scripts de datos de ejemplo (`users`, `cities`, `itineraries`, `activities`) no están cubiertos por pruebas.
- Las contraseñas de los usuarios de ejemplo están hasheadas en el repositorio con fines de demo; no usar contraseñas reales en esos datos.
