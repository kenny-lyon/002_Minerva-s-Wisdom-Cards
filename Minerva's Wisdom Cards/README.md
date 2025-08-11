# 🧠 Minerva's Wisdom Cards

Sistema de creación de flashcards multimedia con repetición espaciada adaptativa, gamificación y colaboración en tiempo real.

## ✨ Características

- **📝 Editor Drag-and-Drop**: Combina texto, imágenes, audio y video en tarjetas interactivas
- **🧠 Repetición Espaciada Adaptativa**: Algoritmo inteligente basado en curva de olvido individual
- **🏆 Sistema de Gamificación**: Puntos, niveles, logros, badges y competencias
- **📊 Analytics Personalizado**: Dashboard completo con métricas de aprendizaje
- **👥 Modo Colaborativo**: Grupos, mazos compartidos y sincronización en tiempo real

## 🚀 Instalación

### 1. Clonar repositorio
```bash
git clone <tu-repositorio>
cd "Minerva's Wisdom Cards"
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Instalar SQLite (si no está instalado)
```bash
# En sistemas con Python
pip install sqlite3

# O descargar desde https://sqlite.org/download.html
```

### 4. Configurar variables de entorno
```bash
cp .env.example .env
# Edita .env con tus configuraciones
```

### 5. Iniciar servidor
```bash
# Desarrollo (con nodemon)
npm run dev

# Producción
npm start
```

### 6. Abrir navegador
```
http://localhost:3000
```

## 📁 Estructura del Proyecto

```
Minerva's Wisdom Cards/
├── server.js                 # Servidor Express principal
├── package.json              # Dependencias y scripts
├── minerva.db                # Base de datos SQLite (se crea automáticamente)
├── public/                   # Frontend estático
│   ├── index.html            # Página principal
│   ├── css/
│   │   └── styles.css        # Estilos principales
│   └── js/
│       ├── api.js            # Cliente API REST
│       ├── app.js            # Aplicación principal
│       ├── editor.js         # Editor de tarjetas
│       ├── study.js          # Sistema de estudio
│       ├── analytics.js      # Dashboard analíticas
│       ├── gamification.js   # Sistema de gamificación
│       └── collaboration.js  # Colaboración tiempo real
└── README.md                 # Este archivo
```

## 🛠️ Tecnologías

### Backend
- **Express.js** - Servidor web
- **SQLite + better-sqlite3** - Base de datos
- **Socket.IO** - WebSockets para tiempo real
- **bcrypt** - Encriptación de contraseñas
- **jsonwebtoken** - Autenticación JWT

### Frontend
- **HTML5/CSS3** - Interfaz de usuario
- **JavaScript Vanilla** - Lógica de cliente
- **Chart.js** - Gráficos y analíticas
- **Socket.IO Client** - Comunicación tiempo real

## 📊 Base de Datos

El sistema utiliza SQLite con las siguientes tablas:

- `users` - Usuarios del sistema
- `decks` - Mazos de tarjetas
- `cards` - Tarjetas individuales
- `card_repetitions` - Datos de repetición espaciada
- `review_history` - Historial de estudios
- `user_achievements` - Logros de usuarios
- `groups` - Grupos colaborativos
- `group_members` - Miembros de grupos

## 🎮 Sistema de Gamificación

### Niveles de Usuario
1. **Novato** (0 puntos)
2. **Aprendiz** (100 puntos)
3. **Estudiante** (300 puntos)
4. **Erudito** (600 puntos)
5. **Sabio** (1000 puntos)
6. **Maestro** (1500 puntos)
7. **Filósofo** (2200 puntos)
8. **Iluminado** (3000 puntos)
9. **Minerva** (4000 puntos)

### Sistema de Puntos
- Crear tarjeta: **5 puntos**
- Completar mazo: **20 puntos**
- Sesión de estudio: **10 puntos**
- Respuesta correcta: **2 puntos**
- Racha diaria: **15 puntos**
- Compartir mazo: **10 puntos**

## 🧠 Algoritmo de Repetición Espaciada

El sistema implementa un algoritmo adaptativo basado en:

- **Factor de facilidad individual**
- **Curva de olvido personalizada**  
- **Tiempo de respuesta**
- **Historial de rendimiento**
- **Dificultad por categorías**
- **Racha de estudio**

## 🤝 Colaboración

### Funcionalidades
- Crear grupos públicos/privados
- Compartir mazos en tiempo real
- Sincronización automática
- Chat grupal (futuro)

## 📈 APIs Disponibles

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Obtener usuario actual

### Mazos
- `GET /api/decks` - Listar mazos
- `POST /api/decks` - Crear mazo
- `PUT /api/decks/:id` - Actualizar mazo
- `DELETE /api/decks/:id` - Eliminar mazo

### Tarjetas
- `GET /api/decks/:id/cards` - Obtener tarjetas
- `POST /api/decks/:id/cards` - Crear tarjeta
- `PUT /api/decks/:deckId/cards/:cardId` - Actualizar tarjeta
- `DELETE /api/decks/:deckId/cards/:cardId` - Eliminar tarjeta

## 🔧 Desarrollo

### Scripts disponibles
```bash
npm run dev      # Desarrollo con nodemon
npm start        # Producción
```

### Estructura de desarrollo
1. Backend en `server.js`
2. Frontend en `public/`
3. Base de datos SQLite se crea automáticamente
4. Hot-reload con nodemon

## 📝 Licencia

ISC License

## 👨‍💻 Desarrollado con Claude Code

Este proyecto fue desarrollado con la asistencia de Claude Code para crear un sistema completo de flashcards con todas las funcionalidades modernas de aprendizaje.