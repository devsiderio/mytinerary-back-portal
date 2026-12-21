
# MyTinerary API ⚙️

API REST desarrollada para gestionar la lógica de negocio, autenticación y persistencia de datos de MyTinerary.

**🔗 Frontend asociado:** [https://github.com/devsiderio/mytinerary-portal](https://github.com/devsiderio/mytinerary-portal)  
**🔗 Demo:** [https://mytinerary-portal.vercel.app](https://mytinerary-portal.vercel.app)  
**🔗 API deployada:** [https://mytinerary-devsiderio.onrender.com/api/](https://mytinerary-devsiderio.onrender.com/api/)

---

## 🚀 Tecnologías

- **Node.js** + **Express** — Servidor rápido y escalable
- **MongoDB** + **Mongoose** — Base de datos NoSQL con modelado robusto
- **Passport.js** — Estrategia de autenticación JWT
- **Bcrypt** — Encriptación segura de contraseñas
- **JOI** — Validación de datos de entrada
- **CORS** — Orígenes permitidos configurables (solo los del frontend)
- **Dotenv** — Gestión de variables de entorno

---

## 📋 Modelos de datos

| Recurso | Descripción |
|---------|-------------|
| **User** | Autenticación, roles (user/admin), datos de perfil |
| **City** | Destinos turísticos con foto, país y descripción |
| **Itinerary** | Planes de viaje (precio, duración, likes, tags, autor) |
| **Activity** | Actividades específicas dentro de cada itinerario |

---

## 🔐 Seguridad

- Autenticación con JWT (Bearer token) y contraseñas hasheadas con bcrypt.
- Las lecturas son públicas; crear, editar y borrar ciudades, itinerarios, actividades y usuarios requiere un token con rol `admin`.
- Solo `/api/auth/signup`, `/api/auth/signin` y las lecturas públicas responden sin token.
- Los endpoints de usuarios nunca devuelven contraseñas ni mails.
- Validación de entrada con JOI en registro e inicio de sesión; las actualizaciones aceptan solo campos permitidos.
- CORS restringido a los orígenes de `CORS_ORIGINS`.
- El manejador de errores no expone detalles internos.

Para dar rol `admin` a un usuario ya registrado:

```bash
npm run admin -- correo@ejemplo.com
```

---

## 🛠️ Instalación local

Requisito: Node.js 20.19 o superior.

```bash
# Clonar repositorio
git clone https://github.com/devsiderio/mytinerary-back-portal.git

# Entrar a la carpeta descargada
cd mytinerary-back-portal

# Instalar dependencias
npm install

# Copiar el ejemplo de variables de entorno y completar los valores
cp .env.example .env
```

## Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto del servidor (por defecto `8080`) |
| `LINK_DB` | Cadena de conexión de MongoDB (obligatoria) |
| `SECRET_KEY` | Clave para firmar los tokens JWT (obligatoria) |
| `CORS_ORIGINS` | Orígenes del navegador permitidos, separados por coma |

## Ejecutar

```bash
npm run dev
```

## Autor y licencia

- Mariano J. Portal [@devsiderio](https://github.com/devsiderio)
- Licencia [MIT](./LICENSE)
