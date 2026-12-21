# AGENTS.md — MyTinerary API

Guía para agentes y colaboradores que trabajen en este repositorio. Leer también `README.md` y `DECISIONES.md`.

## Comandos

- `npm run dev`: servidor local con `tsx watch` (requiere `.env`).
- `npm run typecheck`: `tsc --noEmit` sobre código y pruebas (obligatorio antes de cerrar).
- `npm run build`: compila TypeScript a `dist/` con `tsconfig.build.json`.
- `npm start`: ejecuta `dist/bin/www.js` (producción).
- `npm test`: pruebas con `node --import tsx --test`. Las de integración se saltean si no está `TEST_MONGO_URL`; para correrlas usar una MongoDB de prueba.
- Antes de cerrar un cambio: `npm run typecheck`, `npm test` y `npm run build` en verde.

## Reglas del proyecto

- TypeScript 6.0.3 estricto, ESM con `NodeNext`; los imports relativos llevan extensión `.js` (aunque el archivo fuente sea `.ts`) y los tipos se importan con `import type`.
- No usar `any`, `@ts-ignore` ni desactivar `strict`. Preferir `unknown` + narrowing.
- Las lecturas son públicas; toda escritura (POST/PUT/DELETE) debe llevar `requireAuth, requireAdmin`. No agregar rutas de escritura sin ambos middlewares.
- Nunca devolver `password`, `mail` de terceros ni `err.message` en respuestas. Los errores inesperados van a `next(error)` y el manejador responde genérico.
- Validar entradas nuevas con Joi y usar `pickFields` para whitelist de campos en creación/actualización.
- bcrypt siempre en modo asíncrono (`hash`/`compare`).
- Mongoose 9: usar `returnDocument: "after"` en lugar de `new: true`; los modelos y el `req.user` de Express están tipados en `types/express.d.ts`.
- Variables de entorno: documentar cualquier variable nueva en `.env.example` y en el README.
- Licencia MIT; mantener dependencias actualizadas y libres. Si se agrega una dependencia, justificar por qué se gana el lugar.
- Respuestas JSON con la forma `{ success, message, response }` (salvo endpoints con forma propia como `data_carousel`).
- No crear commits, push ni deploy sin pedido explícito del usuario.
- Si se cambia un comportamiento o una decisión, actualizar `README.md` y `DECISIONES.md`.
