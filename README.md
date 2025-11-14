# TP Programación 4 – Autenticación con Context API

Sistema de autenticación completo usando:

- **Backend:** FastAPI + SQLModel + PostgreSQL + JWT  
- **Frontend:** React (Vite) + Context API + React Router + Material-UI  

El objetivo es implementar la guía de autenticación con Context API usando un backend real (FastAPI + JWT) en lugar de archivos JSON.

---

## 🧩 Estructura del proyecto

```txt
TpProgramacion4Autenticaci-n-Context-API/
├── Backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── db.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── auth.py
│   ├── requirements.txt
│   └── .env.example          (opcional)
├── Frontend/
│   ├── src/                  # código del frontend (React)
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
└── Documentacion.txt         # documentación ampliada del TP
```

---

## 🖥️ Backend (FastAPI + PostgreSQL)

### Tecnologías

- Python 3.10+
- FastAPI
- SQLModel
- PostgreSQL
- passlib
- python-jose
- python-dotenv
- uvicorn

### Configuración de base de datos

En `Backend/app/db.py` se define:

```python
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg2://auth_user:auth_pass@localhost:5432/auth_db",
)
```

Se puede usar:

- La URL por defecto (`auth_user` / `auth_pass` / `auth_db`), o  
- Definir una variable de entorno `DATABASE_URL`, por ejemplo en un archivo `.env`.

Ejemplo de `.env` (ver `.env.example` si está presente):

```env
DATABASE_URL=postgresql+psycopg2://USER:PASSWORD@localhost:5432/NOMBRE_DB
SECRET_KEY=cambia_esta_clave
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

`Backend/app/__init__.py` carga automáticamente `.env`:

```python
from dotenv import load_dotenv
load_dotenv()
```

### Endpoints principales

- **`POST /auth/register`**  
  Registra un usuario nuevo.

  **Body:**
  ```json
  { "email": "user@test.com", "password": "123456" }
  ```

  **Respuesta `201 Created`:**
  ```json
  { "id": 1, "email": "user@test.com" }
  ```

- **`POST /auth/login`**  
  Autentica un usuario y devuelve un JWT.

  **Body:**
  ```json
  { "email": "user@test.com", "password": "123456" }
  ```

  **Respuesta `200 OK`:**
  ```json
  { "access_token": "<jwt>", "token_type": "bearer" }
  ```

- **`GET /me`**  
  Devuelve el usuario autenticado.

  **Header:** `Authorization: Bearer <token>`

  **Respuesta `200 OK`:**
  ```json
  { "id": 1, "email": "user@test.com" }
  ```

### Instalación y ejecución del backend

1. Ir a la carpeta del backend:

   ```bash
   cd Backend
   ```

2. Crear y activar entorno virtual de Python:

   ```bash
   python -m venv venv

   # Windows:
   venv\Scripts\activate

   # Linux/Mac:
   source venv/bin/activate
   ```

3. Instalar dependencias:

   ```bash
   pip install -r requirements.txt
   ```

4. Configurar variables de entorno:

   - Crear un archivo `.env` (opcional pero recomendado) copiando desde `.env.example`, o  
   - Ajustar directamente `DATABASE_URL` en `app/db.py`.

5. Ejecutar el servidor:

   ```bash
   python -m uvicorn app.main:app --reload
   ```

6. Acceder a la API y documentación:

   - API: `http://localhost:8000`
   - Swagger: `http://localhost:8000/docs`

---

## 🌐 Frontend (React + Vite + Context API)

### Tecnologías

- Node.js 18+ (recomendado)
- React
- React Router DOM
- Context API
- Material-UI (MUI)
- Vite

### Arquitectura de autenticación

En el frontend se implementa:

- **`AuthContext`**:
  - Maneja:
    - `user` (objeto con `id` y `email`)
    - `token` (JWT)
    - `isAuthenticated`
    - `loading` / `initializing`
    - métodos `login(email, password)` y `logout()`
  - Persiste el token en `localStorage`.
  - Al iniciar la app:
    - Si hay token en `localStorage`, se llama a `/me` para restaurar la sesión.

- **Páginas**:
  - `Login` → permite autenticarse.
  - `Register` → permite registrar un usuario nuevo.
  - `Dashboard` → ruta protegida (solo usuarios logueados).

- **Rutas**:
  - `/login`
  - `/register`
  - `/dashboard` (ruta protegida: redirige a `/login` si no hay sesión).

El frontend se comunica con el backend en `http://localhost:8000` mediante un helper `httpJson` que:

- Hace `fetch` a `API_URL + path`.
- Agrega `Authorization: Bearer <token>` cuando corresponde.
- Lanza errores legibles en base a `detail` / `message` devueltos por la API.

### Instalación y ejecución del frontend

1. Ir a la carpeta del frontend:

   ```bash
   cd Frontend
   ```

2. Instalar dependencias:

   ```bash
   npm install
   ```

3. Levantar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

4. Abrir el navegador en:

   ```
   http://localhost:5173
   ```

> **Nota:** el backend debe estar corriendo en `http://localhost:8000` para que el frontend funcione correctamente.

---

## ✅ Flujo de prueba sugerido (para el profesor)

1. **Levantar backend**:

   ```bash
   cd Backend
   python -m venv venv
   # activar venv...
   pip install -r requirements.txt
   python -m uvicorn app.main:app --reload
   ```

2. **Levantar frontend**:

   ```bash
   cd Frontend
   npm install
   npm run dev
   ```

3. **Desde el navegador** (`http://localhost:5173`):

   - **Registro**:
     - Ir a `/register`.
     - Crear usuario con email y contraseña (mínimo 6 caracteres).
     - Ver que el backend responde `201 Created` en `/auth/register`.

   - **Login**:
     - Ir a `/login`.
     - Iniciar sesión con el email y la contraseña registrados.
     - Ver que se navega a `/dashboard`.

   - **Dashboard (ruta protegida)**:
     - Ver la información del usuario (al menos el `email`).
     - Refrescar (F5) y comprobar que la sesión se mantiene (gracias al token en `localStorage`).
     - Intentar acceder a `/dashboard` sin estar logueado → debe redirigir a `/login`.

   - **Logout**:
     - Usar el botón "Cerrar sesión" en el Dashboard.
     - Confirmar que se vuelve a `/login` y que `/dashboard` ya no es accesible sin login.

---

## 📄 Notas sobre el repositorio

- No se incluyen carpetas generadas:
  - `Backend/venv/`
  - `Frontend/node_modules/`
- Las dependencias del backend están en `Backend/requirements.txt`.
- Las dependencias del frontend están en `Frontend/package.json`.
- `Documentacion.txt` contiene una versión más extensa de la explicación técnica (backend y frontend).

Este proyecto implementa la autenticación con Context API siguiendo la guía de la cátedra, utilizando un backend real con FastAPI, SQLModel, JWT y PostgreSQL.
