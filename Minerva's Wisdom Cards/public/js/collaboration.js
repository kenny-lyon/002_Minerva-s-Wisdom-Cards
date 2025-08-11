document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const createGroupBtn = document.getElementById('create-group-btn');
    const joinGroupBtn = document.getElementById('join-group-btn');
    const createGroupModal = document.getElementById('create-group-modal');
    const joinGroupModal = document.getElementById('join-group-modal');
    const createGroupForm = document.getElementById('create-group-form');
    const closeCreateGroup = createGroupModal?.querySelector('.close-modal');
    const closeJoinGroup = joinGroupModal?.querySelector('.close-modal');
    const groupSearch = document.getElementById('group-search');
    const searchGroupBtn = document.getElementById('search-group-btn');
    const searchResults = document.querySelector('.search-results');
    const groupsGrid = document.querySelector('.groups-grid');
    const sharedDecksGrid = document.querySelector('.shared-decks-grid');
    
    // Estado de colaboración
    let collaborationState = {
        socket: null,
        currentUser: {
            id: 1, // Simulado - En producción, se obtendría de la sesión
            username: 'Usuario'
        },
        groups: [],
        sharedDecks: []
    };
    
    // Inicializar colaboración
    function initCollaboration() {
        // Configurar eventos de botones
        createGroupBtn.addEventListener('click', () => {
            createGroupModal.style.display = 'flex';
        });
        
        joinGroupBtn.addEventListener('click', () => {
            joinGroupModal.style.display = 'flex';
        });
        
        if (closeCreateGroup) {
            closeCreateGroup.addEventListener('click', () => {
                createGroupModal.style.display = 'none';
            });
        }
        
        if (closeJoinGroup) {
            closeJoinGroup.addEventListener('click', () => {
                joinGroupModal.style.display = 'none';
            });
        }
        
        // Cerrar modales al hacer clic fuera de ellos
        window.addEventListener('click', (e) => {
            if (e.target === createGroupModal) {
                createGroupModal.style.display = 'none';
            }
            if (e.target === joinGroupModal) {
                joinGroupModal.style.display = 'none';
            }
        });
        
        // Formulario de creación de grupo
        if (createGroupForm) {
            createGroupForm.addEventListener('submit', handleCreateGroup);
        }
        
        // Búsqueda de grupos
        if (searchGroupBtn) {
            searchGroupBtn.addEventListener('click', handleSearchGroups);
        }
        
        // Cargar grupos y mazos compartidos
        loadUserGroups();
        loadSharedDecks();
        
        // Inicializar Socket.io para tiempo real
        initRealTimeCollaboration();
    }
    
    // Inicializar colaboración en tiempo real con Socket.io
    function initRealTimeCollaboration() {
        // Simulación - En producción, esto se conectaría al servidor Socket.io
        console.log('Inicializando colaboración en tiempo real...');
        
        // Simular conexión de socket
        collaborationState.socket = {
            emit: function(event, data) {
                console.log(`Emitiendo evento ${event}:`, data);
            },
            on: function(event, callback) {
                console.log(`Escuchando evento ${event}`);
                // Simular eventos de tiempo real
                if (event === 'group_update') {
                    // Simular actualización de grupo después de 5 segundos
                    setTimeout(() => {
                        callback({
                            groupId: 1,
                            action: 'new_member',
                            data: {
                                username: 'NuevoUsuario'
                            }
                        });
                    }, 5000);
                }
            }
        };
        
        // Escuchar actualizaciones de grupos
        collaborationState.socket.on('group_update', handleGroupUpdate);
        
        // Escuchar actualizaciones de mazos compartidos
        collaborationState.socket.on('shared_deck_update', handleSharedDeckUpdate);
    }
    
    // Manejar creación de grupo
    function handleCreateGroup(e) {
        e.preventDefault();
        
        const groupName = document.getElementById('group-name').value;
        const groupDescription = document.getElementById('group-description').value;
        const privacy = document.querySelector('input[name="privacy"]:checked').value;
        
        // Simulación - En producción, esto se enviaría al servidor
        const newGroup = {
            id: Date.now(),
            name: groupName,
            description: groupDescription,
            privacy: privacy,
            members: [collaborationState.currentUser],
            owner: collaborationState.currentUser,
            createdAt: new Date().toISOString()
        };
        
        console.log('Creando grupo:', newGroup);
        
        // Añadir a la lista de grupos
        collaborationState.groups.push(newGroup);
        
        // Actualizar UI
        renderGroups();
        
        // Cerrar modal
        createGroupModal.style.display = 'none';
        createGroupForm.reset();
        
        // Notificar a otros usuarios
        if (collaborationState.socket) {
            collaborationState.socket.emit('group_update', {
                groupId: newGroup.id,
                action: 'group_created',
                data: newGroup
            });
        }

        // Mostrar notificación de éxito
        if (window.app && window.app.showNotification) {
            window.app.showNotification('Grupo creado exitosamente!');
        }
    }
    
    // Manejar búsqueda de grupos
    function handleSearchGroups() {
        const searchTerm = groupSearch.value.trim();
        
        if (!searchTerm) {
            if (window.app && window.app.showNotification) {
                window.app.showNotification('Ingresa un término de búsqueda', 'error');
            }
            return;
        }

        // Simulación de búsqueda
        const mockGroups = [
            { id: 1, name: 'Estudiantes de Medicina', description: 'Grupo para estudiar medicina', privacy: 'public', members: 15 },
            { id: 2, name: 'Programadores', description: 'Compartir conocimiento de programación', privacy: 'public', members: 32 },
            { id: 3, name: 'Idiomas', description: 'Aprender idiomas juntos', privacy: 'public', members: 8 }
        ];

        const filteredGroups = mockGroups.filter(group => 
            group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            group.description.toLowerCase().includes(searchTerm.toLowerCase())
        );

        renderSearchResults(filteredGroups);
    }

    // Renderizar resultados de búsqueda
    function renderSearchResults(groups) {
        if (!searchResults) return;

        searchResults.innerHTML = '';

        if (groups.length === 0) {
            searchResults.innerHTML = '<p>No se encontraron grupos.</p>';
            return;
        }

        groups.forEach(group => {
            const groupElement = document.createElement('div');
            groupElement.className = 'search-result-item';
            groupElement.innerHTML = `
                <div class="group-info">
                    <h4>${group.name}</h4>
                    <p>${group.description}</p>
                    <span class="member-count">${group.members} miembros</span>
                </div>
                <button class="btn join-btn" onclick="joinGroup(${group.id})">
                    Unirse
                </button>
            `;
            searchResults.appendChild(groupElement);
        });
    }

    // Unirse a un grupo
    function joinGroup(groupId) {
        console.log(`Uniéndose al grupo ${groupId}`);
        
        // Simulación de unirse al grupo
        const group = {
            id: groupId,
            name: `Grupo ${groupId}`,
            description: 'Grupo de estudio',
            privacy: 'public',
            members: [collaborationState.currentUser],
            joinedAt: new Date().toISOString()
        };

        collaborationState.groups.push(group);
        renderGroups();

        if (window.app && window.app.showNotification) {
            window.app.showNotification('Te uniste al grupo exitosamente!');
        }

        // Cerrar modal
        if (joinGroupModal) {
            joinGroupModal.style.display = 'none';
        }
    }

    // Cargar grupos del usuario
    function loadUserGroups() {
        // Cargar grupos desde localStorage o usar datos simulados
        const savedGroups = localStorage.getItem('minerva_user_groups');
        if (savedGroups) {
            collaborationState.groups = JSON.parse(savedGroups);
        } else {
            // Grupos de ejemplo
            collaborationState.groups = [
                {
                    id: 1,
                    name: 'Mi Primer Grupo',
                    description: 'Grupo de estudio personal',
                    privacy: 'private',
                    members: [collaborationState.currentUser],
                    owner: collaborationState.currentUser,
                    createdAt: new Date().toISOString()
                }
            ];
        }
        
        renderGroups();
    }

    // Renderizar grupos
    function renderGroups() {
        if (!groupsGrid) return;

        groupsGrid.innerHTML = '';

        if (collaborationState.groups.length === 0) {
            groupsGrid.innerHTML = '<p class="empty-state">No tienes grupos aún. ¡Crea uno!</p>';
            return;
        }

        collaborationState.groups.forEach(group => {
            const groupElement = document.createElement('div');
            groupElement.className = 'group-card';
            groupElement.innerHTML = `
                <div class="group-header">
                    <h3>${group.name}</h3>
                    <span class="privacy-badge ${group.privacy}">${group.privacy === 'public' ? 'Público' : 'Privado'}</span>
                </div>
                <p class="group-description">${group.description}</p>
                <div class="group-stats">
                    <span><i class="fas fa-users"></i> ${group.members ? group.members.length : 1} miembros</span>
                    <span><i class="fas fa-calendar"></i> ${formatDate(group.createdAt)}</span>
                </div>
                <div class="group-actions">
                    <button class="btn secondary-btn" onclick="viewGroup(${group.id})">
                        <i class="fas fa-eye"></i> Ver
                    </button>
                    <button class="btn primary-btn" onclick="shareDecksWithGroup(${group.id})">
                        <i class="fas fa-share"></i> Compartir Mazos
                    </button>
                </div>
            `;
            groupsGrid.appendChild(groupElement);
        });

        // Guardar en localStorage
        localStorage.setItem('minerva_user_groups', JSON.stringify(collaborationState.groups));
    }

    // Cargar mazos compartidos
    function loadSharedDecks() {
        // Cargar mazos compartidos desde localStorage o usar datos simulados
        const savedDecks = localStorage.getItem('minerva_shared_decks');
        if (savedDecks) {
            collaborationState.sharedDecks = JSON.parse(savedDecks);
        } else {
            // Mazos de ejemplo
            collaborationState.sharedDecks = [
                {
                    id: 1,
                    title: 'Vocabulario Inglés',
                    description: 'Palabras comunes en inglés',
                    author: 'Usuario123',
                    cards: 50,
                    sharedAt: new Date().toISOString(),
                    groupId: 1
                },
                {
                    id: 2,
                    title: 'Fórmulas Matemáticas',
                    description: 'Fórmulas básicas de álgebra',
                    author: 'MathTeacher',
                    cards: 25,
                    sharedAt: new Date().toISOString(),
                    groupId: 1
                }
            ];
        }
        
        renderSharedDecks();
    }

    // Renderizar mazos compartidos
    function renderSharedDecks() {
        if (!sharedDecksGrid) return;

        sharedDecksGrid.innerHTML = '';

        if (collaborationState.sharedDecks.length === 0) {
            sharedDecksGrid.innerHTML = '<p class="empty-state">No hay mazos compartidos aún.</p>';
            return;
        }

        collaborationState.sharedDecks.forEach(deck => {
            const deckElement = document.createElement('div');
            deckElement.className = 'shared-deck-card';
            deckElement.innerHTML = `
                <div class="deck-header">
                    <h3>${deck.title}</h3>
                    <span class="author">por ${deck.author}</span>
                </div>
                <p class="deck-description">${deck.description}</p>
                <div class="deck-stats">
                    <span><i class="fas fa-layer-group"></i> ${deck.cards} tarjetas</span>
                    <span><i class="fas fa-calendar"></i> ${formatDate(deck.sharedAt)}</span>
                </div>
                <div class="deck-actions">
                    <button class="btn secondary-btn" onclick="previewDeck(${deck.id})">
                        <i class="fas fa-eye"></i> Vista previa
                    </button>
                    <button class="btn primary-btn" onclick="copyDeck(${deck.id})">
                        <i class="fas fa-copy"></i> Copiar a mis mazos
                    </button>
                </div>
            `;
            sharedDecksGrid.appendChild(deckElement);
        });

        // Guardar en localStorage
        localStorage.setItem('minerva_shared_decks', JSON.stringify(collaborationState.sharedDecks));
    }

    // Manejar actualizaciones de grupo
    function handleGroupUpdate(data) {
        console.log('Actualización de grupo recibida:', data);
        
        if (data.action === 'new_member') {
            if (window.app && window.app.showNotification) {
                window.app.showNotification(`${data.data.username} se unió al grupo!`, 'info');
            }
        } else if (data.action === 'group_created') {
            if (window.app && window.app.showNotification) {
                window.app.showNotification('Nuevo grupo creado', 'info');
            }
        }
    }

    // Manejar actualizaciones de mazos compartidos
    function handleSharedDeckUpdate(data) {
        console.log('Actualización de mazo compartido:', data);
        
        if (window.app && window.app.showNotification) {
            window.app.showNotification(`Nuevo mazo compartido: ${data.title}`, 'info');
        }
        
        // Recargar mazos compartidos
        loadSharedDecks();
    }

    // Funciones utilitarias
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }

    // Funciones expuestas globalmente
    window.joinGroup = joinGroup;
    
    window.viewGroup = function(groupId) {
        console.log('Viendo grupo:', groupId);
        if (window.app && window.app.showNotification) {
            window.app.showNotification('Función de vista de grupo en desarrollo');
        }
    };

    window.shareDecksWithGroup = function(groupId) {
        console.log('Compartiendo mazos con grupo:', groupId);
        if (window.app && window.app.showNotification) {
            window.app.showNotification('Función de compartir mazos en desarrollo');
        }
    };

    window.previewDeck = function(deckId) {
        console.log('Vista previa del mazo:', deckId);
        if (window.app && window.app.showNotification) {
            window.app.showNotification('Vista previa del mazo en desarrollo');
        }
    };

    window.copyDeck = function(deckId) {
        console.log('Copiando mazo:', deckId);
        if (window.app && window.app.showNotification) {
            window.app.showNotification('Mazo copiado a tus mazos!');
        }
    };

    // Inicializar colaboración cuando el DOM esté listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCollaboration);
    } else {
        initCollaboration();
    }
});