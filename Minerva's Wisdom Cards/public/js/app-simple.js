// Aplicación principal simplificada - Sin autenticación
document.addEventListener('DOMContentLoaded', () => {
    
    // Referencias a elementos del DOM
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section');
    const getStartedBtn = document.getElementById('get-started-btn');
    const userLevelDisplay = document.getElementById('user-level-display');
    const userPointsDisplay = document.getElementById('user-points-display');
    
    // Estado de la aplicación (sin autenticación)
    let appState = {
        currentUser: {
            username: 'Usuario Local',
            level: 1,
            points: 0,
            streak: 0
        },
        socket: null
    };

    // Inicialización
    init();

    function init() {
        setupEventListeners();
        loadLocalUserData();
        setupSocketConnection();
        
        // Mostrar sección de inicio por defecto
        showSection('home-section');
    }

    // Configurar event listeners
    function setupEventListeners() {
        // Navegación
        navLinks.forEach(link => {
            link.addEventListener('click', handleNavigation);
        });

        // Botón de comenzar
        getStartedBtn?.addEventListener('click', () => {
            showSection('create-section');
            updateActiveNavLink(document.getElementById('create-link'));
        });

        // Cerrar modales al hacer clic fuera
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                hideModal(e.target);
            }
        });
    }

    // Cargar datos del usuario local (localStorage)
    function loadLocalUserData() {
        const savedData = localStorage.getItem('minerva_user_data');
        if (savedData) {
            appState.currentUser = { ...appState.currentUser, ...JSON.parse(savedData) };
        }
        updateUserDisplay();
    }

    // Guardar datos del usuario local
    function saveLocalUserData() {
        localStorage.setItem('minerva_user_data', JSON.stringify(appState.currentUser));
    }

    // Actualizar display del usuario
    function updateUserDisplay() {
        if (userLevelDisplay) {
            userLevelDisplay.textContent = `Nivel ${appState.currentUser.level}`;
        }
        if (userPointsDisplay) {
            userPointsDisplay.textContent = appState.currentUser.points;
        }
    }

    // Configurar conexión Socket.IO (opcional)
    function setupSocketConnection() {
        try {
            if (typeof io !== 'undefined') {
                appState.socket = io();
                
                appState.socket.on('connect', () => {
                    console.log('Conectado a Socket.IO');
                });

                appState.socket.on('group_update', (data) => {
                    console.log('Actualización de grupo:', data);
                    showNotification('Actualización del grupo: ' + data.action);
                });

                appState.socket.on('deck_shared', (data) => {
                    console.log('Mazo compartido:', data);
                    showNotification('Nuevo mazo compartido: ' + data.title);
                });
            }
        } catch (error) {
            console.log('Socket.IO no disponible - funcionando en modo local');
        }
    }

    // Manejar navegación
    function handleNavigation(e) {
        e.preventDefault();
        const targetId = e.target.id.replace('-link', '-section');
        showSection(targetId);
        updateActiveNavLink(e.target);
    }

    // Mostrar sección
    function showSection(sectionId) {
        sections.forEach(section => {
            section.classList.remove('active-section');
            section.classList.add('hidden-section');
        });
        
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active-section');
            targetSection.classList.remove('hidden-section');
        }
    }

    // Actualizar navegación activa
    function updateActiveNavLink(activeLink) {
        navLinks.forEach(link => link.classList.remove('active'));
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }

    // Mostrar modal
    function showModal(modal) {
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    }

    // Ocultar modal
    function hideModal(modal) {
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    // Mostrar notificación
    function showNotification(message, type = 'success') {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        `;

        // Añadir estilos si no existen
        if (!document.getElementById('notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 15px 20px;
                    border-radius: 5px;
                    color: white;
                    font-weight: 500;
                    z-index: 10000;
                    max-width: 400px;
                    animation: slideIn 0.3s ease;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                .notification.success { background-color: #28a745; }
                .notification.error { background-color: #dc3545; }
                .notification.info { background-color: #17a2b8; }
                .notification-close {
                    background: none;
                    border: none;
                    color: white;
                    font-size: 18px;
                    margin-left: 10px;
                    cursor: pointer;
                }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }

        // Añadir al DOM
        document.body.appendChild(notification);

        // Configurar cierre
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => notification.remove());

        // Auto-remover después de 5 segundos
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }

    // Actualizar puntos del usuario
    function updateUserPoints(points) {
        appState.currentUser.points += points;
        updateUserLevel();
        updateUserDisplay();
        saveLocalUserData();
        showNotification(`+${points} puntos ganados!`);
        
        // Integrar con sistema de gamificación si está disponible
        if (window.gamification) {
            window.gamification.awardPoints('CORRECT_ANSWER', 'local_user');
        }
    }

    // Actualizar nivel del usuario
    function updateUserLevel() {
        const levels = [
            { level: 1, name: 'Novato', minPoints: 0 },
            { level: 2, name: 'Aprendiz', minPoints: 100 },
            { level: 3, name: 'Estudiante', minPoints: 300 },
            { level: 4, name: 'Erudito', minPoints: 600 },
            { level: 5, name: 'Sabio', minPoints: 1000 },
            { level: 6, name: 'Maestro', minPoints: 1500 },
            { level: 7, name: 'Filósofo', minPoints: 2200 },
            { level: 8, name: 'Iluminado', minPoints: 3000 },
            { level: 9, name: 'Minerva', minPoints: 4000 }
        ];

        const currentLevel = appState.currentUser.level;
        const newLevel = levels.reverse().find(l => appState.currentUser.points >= l.minPoints);
        
        if (newLevel && newLevel.level > currentLevel) {
            appState.currentUser.level = newLevel.level;
            showNotification(`¡Subiste a nivel ${newLevel.level} - ${newLevel.name}!`, 'info');
        }
    }

    // Actualizar racha de estudio
    function updateStreak() {
        const today = new Date().toDateString();
        const lastStudy = localStorage.getItem('minerva_last_study');
        
        if (lastStudy === today) {
            return; // Ya estudió hoy
        }
        
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastStudy === yesterday.toDateString()) {
            appState.currentUser.streak += 1;
            updateUserPoints(15); // Bonus por racha
        } else {
            appState.currentUser.streak = 1;
        }
        
        localStorage.setItem('minerva_last_study', today);
        saveLocalUserData();
    }

    // Exponer funciones globalmente para uso en otros scripts
    window.app = {
        showNotification,
        showSection,
        hideModal,
        showModal,
        getCurrentUser: () => appState.currentUser,
        getSocket: () => appState.socket,
        updateUserPoints,
        updateStreak,
        isAuthenticated: () => true, // Siempre true en modo local
        
        // Funciones para compatibilidad con scripts existentes
        updateActiveNavLink,
        loadLocalUserData,
        saveLocalUserData
    };
});