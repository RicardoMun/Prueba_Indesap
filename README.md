## Prueba Indesap

Proyecto con **backend (Node/Express + MongoDB)** y **frontend (React + Vite + Tailwind)**.

Estructura principal:

- `Backend/`: API en Node.js/Express.
- `Frontend/`: Aplicación React con Vite.

---

## Requisitos previos

- Node.js (recomendado: versión LTS actual).
- npm (incluido con Node).
- MongoDB en ejecución (local o en la nube, por ejemplo MongoDB Atlas).

---

## Backend

### 1. Instalación de dependencias

```bash
cd Backend
npm install
```

### 2. Variables de entorno

Crea un archivo `.env` dentro de `Backend/` (si el proyecto lo usa) con al menos la URL de conexión a MongoDB, por ejemplo:

```bash
MONGODB_URI=mongodb+srv://<db_username>:<db_password>@<cluster_name>.mongodb.net/?appName=Cluster0
PORT=3000
```

> Ajusta los nombres de las variables según la configuración real del proyecto.

### 3. Ejecutar el servidor

Modo desarrollo:

```bash
cd Backend
npm run dev
```

El backend normalmente correrá en un puerto tipo `http://localhost:3000` (revisa `Backend/src/app.js` o la variable `PORT`).

---

## Frontend

### 1. Instalación de dependencias

```bash
cd Frontend
npm install
```

### 2. Ejecutar el proyecto

```bash
cd Frontend
npm run dev
```

Vite mostrará en la terminal la URL de desarrollo, normalmente:

---

## Flujo típico de desarrollo

1. Levantar **MongoDB** (local o conexión remota lista).
2. Iniciar el **Backend**:
   - `cd Backend`
   - `npm run dev`
3. Iniciar el **Frontend**:
   - En otra terminal: `cd Frontend`
   - `npm run dev`
4. Abrir el navegador en la URL que indique Vite (por defecto `http://localhost:5173`).


