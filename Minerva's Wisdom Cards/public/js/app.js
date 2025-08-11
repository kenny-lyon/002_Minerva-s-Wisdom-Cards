// Aplicación principal - Gestión de navegación y autenticación
document.addEventListener('DOMContentLoaded', () => {
    
    // Referencias a elementos del DOM
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const loginModal = document.getElementById('login-modal');
    const registerModal = document.getElementById('register-modal');
    const closeModalBtns = document.querySelectorAll('.close-modal');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const switchToRegister = document.getElementById('switch-to-register');
    const switchToLogin = document.getElementById('switch-to-login');
    const logoutLink = document.getElementById('logout-link');
    const usernameDisplay = document.getElementById('username');
    
    // Estado de la aplicación
    let currentUser = null;
    let socket = null;

    // Inicialización
    init();

    async function init() {
        setupEventListeners();
        await checkAuthentication();
        setupSocketConnection();
    }

    // Configurar event listeners
    function setupEventListeners() {
        // Navegación
        navLinks.forEach(link => {
            link.addEventListener('click', handleNavigation);
        });

        // Modales de autenticación
        loginBtn?.addEventListener('click', () => showModal(loginModal));
        registerBtn?.addEventListener('click', () => showModal(registerModal));
        
        closeModalBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                hideModal(loginModal);
                hideModal(registerModal);
            });
        });

        // Cambiar entre login y registro
        switchToRegister?.addEventListener('click', (e) => {
            e.preventDefault();
            hideModal(loginModal);
            showModal(registerModal);
        });

        switchToLogin?.addEventListener('click', (e) => {
            e.preventDefault();
            hideModal(registerModal);
            showModal(loginModal);
        });

        // Formularios
        loginForm?.addEventListener('submit', handleLogin);
        registerForm?.addEventListener('submit', handleRegister);
        logoutLink?.addEventListener('click', handleLogout);

        // Cerrar modales al hacer clic fuera
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                hideModal(e.target);
            }
        });
    }

    // Verificar autenticación
    async function checkAuthentication() {
        if (api.isAuthenticated()) {
            try {
                currentUser = await api.getCurrentUser();
                updateUIForAuthenticatedUser();
            } catch (error) {
                console.error('Error verificando autenticación:', error);
                api.logout();
            }
        }
    }

    // Configurar conexión Socket.IO
    function setupSocketConnection() {
        if (api.isAuthenticated()) {
            socket = io();
            
            socket.on('connect', () => {
                console.log('Conectado a Socket.IO');
            });

            socket.on('group_update', (data) => {
                // Manejar actualizaciones de grupo en tiempo real
                console.log('Actualización de grupo:', data);
                // Aquí puedes actualizar la UI según sea necesario
            });

            socket.on('deck_shared', (data) => {
                // Manejar mazos compartidos en tiempo real
                console.log('Mazo compartido:', data);
                showNotification('Nuevo mazo compartido: ' + data.title);
            });
        }
    }

    // Manejar navegación
    function handleNavigation(e) {
        e.preventDefault();
        const targetId = e.target.id.replace('-link', '-section');
        
        // Verificar autenticación para ciertas secciones
        if (!api.isAuthenticated() && !['home-section'].includes(targetId)) {
            showModal(loginModal);
            return;
        }
        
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
        activeLink.classList.add('active');
    }

    // Manejar login
    async function handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        try {
            showLoadingState(loginForm);
            const response = await api.login(email, password);
            
            currentUser = response.user;
            updateUIForAuthenticatedUser();
            hideModal(loginModal);
            showNotification('Inicio de sesión exitoso');
            setupSocketConnection();
            
        } catch (error) {
            showNotification('Error: ' + error.message, 'error');
        } finally {
            hideLoadingState(loginForm);
        }
    }

    // Manejar registro
    async function handleRegister(e) {
        e.preventDefault();
        
        const username = document.getElementById('register-username').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;

        if (password !== confirmPassword) {
            showNotification('Las contraseñas no coinciden', 'error');
            return;
        }

        try {
            showLoadingState(registerForm);
            const response = await api.register(username, email, password);
            
            currentUser = response.user;
            updateUIForAuthenticatedUser();
            hideModal(registerModal);
            showNotification('Registro exitoso');
            setupSocketConnection();
            
        } catch (error) {
            showNotification('Error: ' + error.message, 'error');
        } finally {
            hideLoadingState(registerForm);
        }
    }

    // Manejar logout
    function handleLogout(e) {
        e.preventDefault();
        api.logout();
        currentUser = null;
        if (socket) {
            socket.disconnect();
            socket = null;
        }
        updateUIForUnauthenticatedUser();
        showSection('home-section');
        showNotification('Sesión cerrada');
    }

    // Actualizar UI para usuario autenticado
    function updateUIForAuthenticatedUser() {
        const userProfile = document.querySelector('.user-profile');
        const loginBtn = document.getElementById('login-btn');
        const registerBtn = document.getElementById('register-btn');
        
        if (userProfile) userProfile.classList.remove('hidden');
        if (loginBtn) loginBtn.style.display = 'none';
        if (registerBtn) registerBtn.style.display = 'none';
        
        if (usernameDisplay && currentUser) {
            usernameDisplay.textContent = currentUser.username;
        }
    }

    // Actualizar UI para usuario no autenticado
    function updateUIForUnauthenticatedUser() {
        const userProfile = document.querySelector('.user-profile');
        const loginBtn = document.getElementById('login-btn');
        const registerBtn = document.getElementById('register-btn');
        
        if (userProfile) userProfile.classList.add('hidden');
        if (loginBtn) loginBtn.style.display = 'inline-block';
        if (registerBtn) registerBtn.style.display = 'inline-block';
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

    // Mostrar estado de carga
    function showLoadingState(form) {
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Cargando...';
        }
    }

    // Ocultar estado de carga
    function hideLoadingState(form) {
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = submitBtn.dataset.originalText || 'Enviar';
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

    // Exponer funciones globalmente para uso en otros scripts
    window.app = {
        showNotification,
        getCurrentUser: () => currentUser,
        getSocket: () => socket,
        showSection,
        isAuthenticated: () => api.isAuthenticated()
    };
});