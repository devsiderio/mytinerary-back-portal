# DECISIONES.md — MyTinerary API

## Decisiones

- **Licencia MIT (permisiva)**: elegida por el autor para todo el proyecto; permite usar, copiar y modificar el código manteniendo el aviso de copyright.
- **TypeScript estricto (6.0.3)**: se fija `~6.0.3` y no TypeScript 7 porque `typescript-eslint`/el ecosistema aún no declara compatibilidad con 7; la versión es coherente con el frontend. Node se mantiene en `>=20.19`.
- **Producción con `tsc` a `dist/`, `tsx` solo en desarrollo/tests**: `npm run build` compila y `npm start` ejecuta `dist/bin/www.js`; en Render el Build Command debe ser `npm ci && npm run build`. Evita depender de type stripping nativo de Node y mantiene los imports con `.js`.
- **Lecturas públicas y escrituras solo para admin**: las escrituras de ciudades, itinerarios, actividades y usuarios requieren JWT con rol `admin`. Los usuarios nuevos tienen rol `user` por defecto. El rol se asigna con `npm run admin -- correo@ejemplo.com`.
- **JWT de 24 horas**: se redujo de 7 días a 1 día; el frontend renueva el token con `POST /api/auth/token` mientras la sesión esté activa. Reduce la ventana de un token robado sin necesitar almacenamiento de revocación.
- **Sin datos sensibles en respuestas**: nunca se devuelven `password` (ni hashes) ni `mail` en listados públicos. `POST /api/users/signup` se eliminó porque duplicaba `/api/auth/signup` sin validación. El controlador de registro ya no devuelve `error.message`.
- **CORS por variable de entorno**: `CORS_ORIGINS` lista los orígenes permitidos (por defecto el frontend de Vercel y `localhost:5173`).
- **Errores genéricos**: el manejador central devuelve `Internal server error` en 500 y `Invalid request` en errores 4xx, sin exponer detalles internos.
- **Validación y whitelist**: Joi valida registro e inicio de sesión (incluido formato de email); creación y actualización usan `utils/pickFields.ts` con listas de campos permitidos. Al crear una ciudad sin `admin_id`, se usa el admin autenticado.
- **Mongoose 9**: se usa `returnDocument: "after"` en `findOneAndUpdate` y `QueryFilter<T>` en las consultas; los seeds convierten strings a `Date`/`ObjectId` explícitamente y cierran la conexión al terminar.
- **Pruebas**: 13 con `node:test` sin base (seguridad, validación, Joi, bcrypt) + 7 de integración contra MongoDB si `TEST_MONGO_URL` está definida (incluye seeds y `make-admin`); en CI se usa el servicio `mongo:8` de GitHub Actions y en local se pueden correr con un contenedor o MongoDB de prueba. `npm test` usa `--test-concurrency=1` para que las pruebas de integración no compartan base. No se agregó `mongodb-memory-server` para no descargar binarios en cada entorno.
- **CI**: GitHub Actions con Node 22 ejecuta `npm ci`, `npm run typecheck`, `npm run build` y `npm test` con MongoDB 8 como servicio.

## Lecciones

- `buffer-equal-constant-time` (dependencia transitiva de `jsonwebtoken` 9.0.2) rompía el arranque en Node 26; la solución fue subir a `jsonwebtoken` 9.0.3.
- Mongoose 9 deprecó `new: true` en `findOneAndUpdate`; genera warning en cada actualización, se reemplazó por `returnDocument: "after"`.
- Los scripts de seed que no llaman a `disconnect()` dejan el proceso vivo después de terminar; ahora todos cierran la conexión.
- `tsx` no chequea tipos: el typecheck vive en `npm run typecheck` y en el build (`tsc`).

## Pendientes y dudas

- El logout es stateless: aunque el token vence en 24 h, sigue siendo válido hasta ese vencimiento. Si hiciera falta revocación inmediata, agregar lista negra o rotación con refresh tokens en BD.
- Evaluar cookies `httpOnly` + `Secure` + `SameSite=None` entre Vercel y Render (requiere `credentials: true`, validación de Origin/CSRF y quitar el token de `localStorage`).
- Los scripts de seed están cubiertos por `test/seeds.test.ts` contra MongoDB de prueba (3 usuarios, 16 ciudades, 18 itinerarios, 54 actividades) y corren en CI.
- `tsc` compila a `dist/`; en Render hay que configurar Build Command `npm ci && npm run build` y Start Command `npm start` (pendiente de confirmar en el panel de Render; hasta entonces el servicio deployado sigue con la versión anterior).
