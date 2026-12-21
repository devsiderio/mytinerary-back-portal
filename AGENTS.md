# AGENTS.md — MyTinerary API

Guía para agentes y colaboradores que trabajen en este repositorio. Leer también `README.md` y `DECISIONES.md`.

## Comandos

- `npm run dev`: servidor local con `node --watch` (requiere `.env`).
- `npm test`: pruebas con el runner de Node (no necesitan MongoDB).
- `node --check <archivo>`: verificación rápida de sintaxis.
- Antes de cerrar un cambio: `npm test` en verde y revisar `git diff --stat`.

## Reglas del proyecto

- Node.js 20.19+; el proyecto usa ESM (`"type": "module"`), importar con extensión `.js`.
- Las lecturas son públicas; toda escritura (POST/PUT/DELETE) debe llevar `requireAuth, requireAdmin`. No agregar rutas de escritura sin ambos middlewares.
- Nunca devolver `password`, `mail` de terceros ni el `err.message` interno en respuestas. Los errores inesperados van a `next(error)` y el manejador responde genérico.
- Validar entradas nuevas con Joi y whitelist de campos en actualizaciones; nada de pasar `req.body` completo a `findByIdAndUpdate`/`create`.
- bcrypt siempre en modo asíncrono (`hash`/`compare`).
- Variables de entorno: documentar cualquier variable nueva en `.env.example` y en el README.
- Licencia MIT; mantener las dependencias actualizadas y libres. Si se agrega una dependencia, justificar por qué se gana el lugar.
- Respuestas JSON con la forma `{ success, message, response }` (salvo endpoints con forma propia como `data_carousel`).
- No crear commits, push ni deploy sin pedido explícito del usuario.
- Si se cambia un comportamiento o una decisión, actualizar `README.md` y `DECISIONES.md`.
