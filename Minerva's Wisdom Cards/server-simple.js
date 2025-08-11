const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Configuración
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'minerva-wisdom-secret-key';

// Base de datos JSON simple
const DB_FILE = 'database.json';

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));

// Inicializar base de datos JSON
function initDatabase() {
    if (!fs.existsSync(DB_FILE)) {
        const initialData = {
            users: [],
            decks: [],
            cards: [],
            card_repetitions: [],
            review_history: [],
            user_achievements: [],
            groups: [],
            group_members: [],
            nextId: {
                users: 1,
                decks: 1,
                cards: 1,
                card_repetitions: 1,
                review_history: 1,
                user_achievements: 1,
                groups: 1,
                group_members: 1
            }
        };
        saveDatabase(initialData);
        console.log('✅ Base de datos JSON inicializada');
    } else {
        console.log('✅ Base de datos JSON cargada');
    }
}

// Leer base de datos
function loadDatabase() {
    try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error cargando base de datos:', error);
        return null;
    }
}

// Guardar base de datos
function saveDatabase(data) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error guardando base de datos:', error);
        return false;
    }
}

// Middleware de autenticación
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Token de acceso requerido' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Token inválido' });
        }
        req.user = user;
        next();
    });
}

// RUTAS DE AUTENTICACIÓN

// Registro de usuario
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const db = loadDatabase();

        if (!username || !email || !password) {
            return res.status(400).json({ error: 'Todos los campos son requeridos' });
        }

        // Verificar si el usuario ya existe
        const existingUser = db.users.find(u => u.email === email || u.username === username);
        if (existingUser) {
            return res.status(409).json({ error: 'Usuario o email ya existe' });
        }

        // Encriptar contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Crear usuario
        const newUser = {
            id: db.nextId.users++,
            username,
            email,
            password: hashedPassword,
            created_at: new Date().toISOString(),
            points: 0,
            level: 1,
            streak_days: 0,
            last_study_date: null,
            forgetting_curve_rate: 0.1,
            mastery_threshold: 0.8
        };

        db.users.push(newUser);
        saveDatabase(db);

        // Generar token
        const token = jwt.sign(
            { id: newUser.id, username, email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        const { password: _, ...userWithoutPassword } = newUser;
        res.status(201).json({
            message: 'Usuario creado exitosamente',
            token,
            user: userWithoutPassword
        });

    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Inicio de sesión
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const db = loadDatabase();

        if (!email || !password) {
            return res.status(400).json({ error: 'Email y contraseña requeridos' });
        }

        // Buscar usuario
        const user = db.users.find(u => u.email === email);
        if (!user) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        // Verificar contraseña
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        // Generar token
        const token = jwt.sign(
            { id: user.id, username: user.username, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        const { password: _, ...userWithoutPassword } = user;
        res.json({
            message: 'Inicio de sesión exitoso',
            token,
            user: userWithoutPassword
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Obtener usuario actual
app.get('/api/auth/me', authenticateToken, (req, res) => {
    const db = loadDatabase();
    const user = db.users.find(u => u.id === req.user.id);
    
    if (!user) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
});

// RUTAS DE MAZOS

// Obtener mazos del usuario
app.get('/api/decks', authenticateToken, (req, res) => {
    try {
        const db = loadDatabase();
        const userDecks = db.decks
            .filter(deck => deck.user_id === req.user.id)
            .map(deck => {
                const cardCount = db.cards.filter(card => card.deck_id === deck.id).length;
                return { ...deck, card_count: cardCount };
            })
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        res.json(userDecks);
    } catch (error) {
        console.error('Error obteniendo mazos:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Crear nuevo mazo
app.post('/api/decks', authenticateToken, (req, res) => {
    try {
        const { title, description, is_public = 0 } = req.body;
        const db = loadDatabase();

        if (!title) {
            return res.status(400).json({ error: 'Título del mazo requerido' });
        }

        const newDeck = {
            id: db.nextId.decks++,
            title,
            description,
            user_id: req.user.id,
            is_public,
            created_at: new Date().toISOString()
        };

        db.decks.push(newDeck);
        saveDatabase(db);

        res.status(201).json(newDeck);
    } catch (error) {
        console.error('Error creando mazo:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Obtener tarjetas de un mazo
app.get('/api/decks/:deckId/cards', authenticateToken, (req, res) => {
    try {
        const { deckId } = req.params;
        const db = loadDatabase();

        // Verificar que el mazo pertenece al usuario
        const deck = db.decks.find(d => d.id === parseInt(deckId) && d.user_id === req.user.id);
        if (!deck) {
            return res.status(404).json({ error: 'Mazo no encontrado' });
        }

        // Obtener tarjetas con datos de repetición
        const cards = db.cards
            .filter(card => card.deck_id === parseInt(deckId))
            .map(card => {
                const repetition = db.card_repetitions.find(
                    r => r.card_id === card.id && r.user_id === req.user.id
                );
                return { ...card, ...repetition };
            })
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

        res.json(cards);
    } catch (error) {
        console.error('Error obteniendo tarjetas:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Crear nueva tarjeta
app.post('/api/decks/:deckId/cards', authenticateToken, (req, res) => {
    try {
        const { deckId } = req.params;
        const { front_content, back_content, category = 'general' } = req.body;
        const db = loadDatabase();

        if (!front_content || !back_content) {
            return res.status(400).json({ error: 'Contenido del frente y reverso requeridos' });
        }

        // Verificar que el mazo pertenece al usuario
        const deck = db.decks.find(d => d.id === parseInt(deckId) && d.user_id === req.user.id);
        if (!deck) {
            return res.status(404).json({ error: 'Mazo no encontrado' });
        }

        const newCard = {
            id: db.nextId.cards++,
            deck_id: parseInt(deckId),
            front_content,
            back_content,
            category,
            created_at: new Date().toISOString()
        };

        db.cards.push(newCard);
        saveDatabase(db);

        res.status(201).json(newCard);
    } catch (error) {
        console.error('Error creando tarjeta:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// Ruta principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Socket.IO
io.on('connection', (socket) => {
    console.log('Usuario conectado:', socket.id);

    socket.on('join_group', (groupId) => {
        socket.join(`group_${groupId}`);
        console.log(`Usuario ${socket.id} se unió al grupo ${groupId}`);
    });

    socket.on('group_update', (data) => {
        socket.to(`group_${data.groupId}`).emit('group_update', data);
    });

    socket.on('share_deck', (data) => {
        socket.to(`group_${data.groupId}`).emit('deck_shared', data);
    });

    socket.on('disconnect', () => {
        console.log('Usuario desconectado:', socket.id);
    });
});

// Inicializar
initDatabase();

server.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`📊 Base de datos: database.json`);
});