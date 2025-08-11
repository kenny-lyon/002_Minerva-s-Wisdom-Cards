// Editor de tarjetas simplificado y funcional
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎨 Inicializando editor de tarjetas...');
    
    // Referencias a elementos del DOM
    const frontEditable = document.getElementById('front-editable');
    const backEditable = document.getElementById('back-editable');
    const deckTitle = document.getElementById('deck-title');
    const deckDescription = document.getElementById('deck-description');
    const addCardBtn = document.getElementById('add-card-btn');
    const saveDeckBtn = document.getElementById('save-deck-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const cardsContainer = document.getElementById('cards-container');
    
    // Tabs para cambiar entre frente y reverso
    const frontTab = document.getElementById('front-tab');
    const backTab = document.getElementById('back-tab');
    const frontPanel = document.getElementById('front-panel');
    const backPanel = document.getElementById('back-panel');
    
    // Herramientas del frente
    const addTextBtn = document.getElementById('add-text-btn');
    const addImageBtn = document.getElementById('add-image-btn');
    const addAudioBtn = document.getElementById('add-audio-btn');
    const addVideoBtn = document.getElementById('add-video-btn');
    
    // Herramientas del reverso  
    const addTextBtnBack = document.getElementById('add-text-btn-back');
    const addImageBtnBack = document.getElementById('add-image-btn-back');
    const addAudioBtnBack = document.getElementById('add-audio-btn-back');
    const addVideoBtnBack = document.getElementById('add-video-btn-back');
    
    // Estado del editor
    let editorState = {
        currentDeck: {
            title: '',
            description: '',
            cards: [
                { front: 'Frente de la tarjeta', back: 'Reverso de la tarjeta' }
            ]
        },
        currentCardIndex: 0,
        currentSide: 'front' // 'front' o 'back'
    };

    // Inicializar editor
    function initEditor() {
        setupEventListeners();
        updateCardPreview();
        console.log('✅ Editor inicializado correctamente');
    }

    // Configurar event listeners
    function setupEventListeners() {
        // Herramientas del frente
        if (addTextBtn) addTextBtn.addEventListener('click', () => addTextElement('front'));
        if (addImageBtn) addImageBtn.addEventListener('click', () => addImageElement('front'));
        if (addAudioBtn) addAudioBtn.addEventListener('click', () => addAudioElement('front'));
        if (addVideoBtn) addVideoBtn.addEventListener('click', () => addVideoElement('front'));
        
        // Herramientas del reverso
        if (addTextBtnBack) addTextBtnBack.addEventListener('click', () => addTextElement('back'));
        if (addImageBtnBack) addImageBtnBack.addEventListener('click', () => addImageElement('back'));
        if (addAudioBtnBack) addAudioBtnBack.addEventListener('click', () => addAudioElement('back'));
        if (addVideoBtnBack) addVideoBtnBack.addEventListener('click', () => addVideoElement('back'));
        
        // Acciones del editor
        if (addCardBtn) addCardBtn.addEventListener('click', addNewCard);
        if (saveDeckBtn) saveDeckBtn.addEventListener('click', saveDeck);
        if (cancelEditBtn) cancelEditBtn.addEventListener('click', cancelEdit);
        
        // Cambios en el contenido
        if (frontEditable) {
            frontEditable.addEventListener('input', () => saveCardContent('front'));
            frontEditable.addEventListener('focus', () => editorState.currentSide = 'front');
        }
        if (backEditable) {
            backEditable.addEventListener('input', () => saveCardContent('back'));
            backEditable.addEventListener('focus', () => editorState.currentSide = 'back');
        }
        
        // Cambios en título y descripción
        if (deckTitle) deckTitle.addEventListener('input', saveDeckInfo);
        if (deckDescription) deckDescription.addEventListener('input', saveDeckInfo);
        
        // Tabs para cambiar entre frente y reverso
        if (frontTab) frontTab.addEventListener('click', () => switchToTab('front'));
        if (backTab) backTab.addEventListener('click', () => switchToTab('back'));
    }

    // Cambiar entre tabs (frente/reverso)
    function switchToTab(side) {
        editorState.currentSide = side;
        
        // Actualizar tabs activos
        if (frontTab && backTab) {
            frontTab.classList.toggle('active', side === 'front');
            backTab.classList.toggle('active', side === 'back');
        }
        
        // Mostrar/ocultar paneles
        if (frontPanel && backPanel) {
            if (side === 'front') {
                frontPanel.classList.remove('hidden');
                backPanel.classList.add('hidden');
            } else {
                frontPanel.classList.add('hidden');
                backPanel.classList.remove('hidden');
            }
        }
    }

    // Añadir elemento de texto
    function addTextElement(side) {
        const targetElement = side === 'front' ? frontEditable : backEditable;
        if (!targetElement) return;

        const textDiv = document.createElement('div');
        textDiv.className = 'editable-element text-element';
        textDiv.contentEditable = true;
        textDiv.textContent = 'Nuevo texto';
        textDiv.style.cssText = `
            display: inline-block;
            padding: 5px;
            margin: 5px;
            border: 2px dashed #ccc;
            border-radius: 4px;
            min-width: 100px;
            cursor: text;
        `;
        
        targetElement.appendChild(textDiv);
        textDiv.focus();
        textDiv.select();
        
        // Evento para quitar el borde al perder foco
        textDiv.addEventListener('blur', () => {
            textDiv.style.border = 'none';
        });
        
        textDiv.addEventListener('focus', () => {
            textDiv.style.border = '2px dashed #007bff';
        });
        
        showNotification('Elemento de texto añadido');
        saveCardContent(side);
    }

    // Añadir elemento de imagen
    function addImageElement(side) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        
        input.onchange = function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(event) {
                const targetElement = side === 'front' ? frontEditable : backEditable;
                if (!targetElement) return;
                
                const imgDiv = document.createElement('div');
                imgDiv.className = 'editable-element image-element';
                imgDiv.style.cssText = `
                    display: inline-block;
                    margin: 5px;
                    text-align: center;
                    border: 2px dashed #ccc;
                    border-radius: 4px;
                    padding: 5px;
                `;
                
                const img = document.createElement('img');
                img.src = event.target.result;
                img.style.cssText = `
                    max-width: 200px;
                    max-height: 200px;
                    width: auto;
                    height: auto;
                    display: block;
                    margin: auto;
                `;
                
                imgDiv.appendChild(img);
                targetElement.appendChild(imgDiv);
                
                showNotification('Imagen añadida');
                saveCardContent(side);
            };
            reader.readAsDataURL(file);
        };
        
        input.click();
    }
    // Utilidades para IndexedDB
    function openAudioDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('MinervaAudioDB', 1);
            request.onupgradeneeded = function(event) {
                const db = event.target.result;
                if (!db.objectStoreNames.contains('audios')) {
                    db.createObjectStore('audios', { keyPath: 'id', autoIncrement: true });
                }
            };
            request.onsuccess = function(event) {
                resolve(event.target.result);
            };
            request.onerror = function(event) {
                reject(event.target.error);
            };
        });
    }

    async function saveAudioToIndexedDB(audioBlob) {
        const db = await openAudioDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction('audios', 'readwrite');
            const store = tx.objectStore('audios');
            const request = store.add({ audio: audioBlob });
            request.onsuccess = function(event) {
                resolve(event.target.result); // ID del audio guardado
            };
            request.onerror = function(event) {
                reject(event.target.error);
            };
        });
    }

    async function getAudioFromIndexedDB(id) {
        const db = await openAudioDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction('audios', 'readonly');
            const store = tx.objectStore('audios');
            const request = store.get(id);
            request.onsuccess = function(event) {
                resolve(event.target.result ? event.target.result.audio : null);
            };
            request.onerror = function(event) {
                reject(event.target.error);
            };
        });
 
    }
    // ...utilidades IndexedDB aquí...

    window.playIndexedDBAudio = async function(audioId) {
        const audioBlob = await getAudioFromIndexedDB(audioId);
        if (!audioBlob) {
            alert('Audio no encontrado');
            return;
        }
        const url = URL.createObjectURL(audioBlob);
        const audio = new Audio(url);
        audio.play();
    };

// ...función addAudioElement y el resto del código...   
    // Añadir elemento de audio
    // ...existing code...
    function addAudioElement(side) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'audio/*';
        input.onchange = async function(event) {
            const file = event.target.files[0];
            if (!file) return;

            // Guardar el audio en IndexedDB y obtener el ID
            const audioId = await saveAudioToIndexedDB(file);

            // Insertar un marcador en el HTML de la tarjeta
            const targetElement = side === 'front' ? frontEditable : backEditable;
            if (!targetElement) return;

            // Puedes personalizar el marcador visual
            const audioDiv = document.createElement('div');
            audioDiv.className = 'editable-element audio-element';
            audioDiv.contentEditable = false;
            audioDiv.dataset.audioId = audioId;
            audioDiv.innerHTML = `<button onclick="playIndexedDBAudio(${audioId})">Reproducir audio</button>`;

            targetElement.appendChild(audioDiv);

            showNotification('Audio añadido');
            saveCardContent(side);
        };
        input.click();
    }
    // ...existing code...

    // Añadir elemento de video
    function addVideoElement(side) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'video/*';
        
        input.onchange = function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(event) {
                const targetElement = side === 'front' ? frontEditable : backEditable;
                if (!targetElement) return;
                
                const videoDiv = document.createElement('div');
                videoDiv.className = 'editable-element video-element';
                videoDiv.style.cssText = `
                    display: block;
                    margin: 10px;
                    padding: 10px;
                    border: 2px dashed #ccc;
                    border-radius: 4px;
                    text-align: center;
                `;
                
                const video = document.createElement('video');
                video.src = event.target.result;
                video.controls = true;
                video.style.cssText = `
                    width: 100%;
                    max-width: 300px;
                    max-height: 200px;
                `;
                
                videoDiv.appendChild(video);
                targetElement.appendChild(videoDiv);
                
                showNotification('Video añadido');
                saveCardContent(side);
            };
            reader.readAsDataURL(file);
        };
        
        input.click();
    }

    // Añadir nueva tarjeta
    function addNewCard() {
        // Guardar tarjeta actual
        saveCardContent('front');
        saveCardContent('back');
        
        // Crear nueva tarjeta
        const newCard = { front: 'Nueva tarjeta - frente', back: 'Nueva tarjeta - reverso' };
        editorState.currentDeck.cards.push(newCard);
        editorState.currentCardIndex = editorState.currentDeck.cards.length - 1;
        
        updateCardsList();
        updateCardPreview();
        showNotification('Nueva tarjeta añadida');
        
        // Dar puntos por crear tarjeta
        if (window.app) {
            window.app.updateUserPoints(5);
        }
    }

    // Guardar contenido de tarjeta
    function saveCardContent(side) {
        const element = side === 'front' ? frontEditable : backEditable;
        if (!element) return;
        
        const currentCard = editorState.currentDeck.cards[editorState.currentCardIndex];
        if (currentCard) {
            currentCard[side] = element.innerHTML;
        }
    }

    // Guardar información del mazo
    function saveDeckInfo() {
        if (deckTitle) editorState.currentDeck.title = deckTitle.value;
        if (deckDescription) editorState.currentDeck.description = deckDescription.value;
    }

    // Guardar mazo completo
    async function saveDeck() {
        try {
            // Guardar contenido actual
            saveCardContent('front');
            saveCardContent('back');
            saveDeckInfo();
            
            const deck = editorState.currentDeck;
            
            if (!deck.title) {
                showNotification('Por favor, añade un título al mazo', 'error');
                deckTitle?.focus();
                return;
            }
            
            if (deck.cards.length === 0) {
                showNotification('El mazo debe tener al menos una tarjeta', 'error');
                return;
            }
            
            // Usar la API para guardar el mazo
            if (window.api) {
                const savedDeck = await window.api.createDeck(deck.title, deck.description);
                
                // Guardar cada tarjeta
                for (const card of deck.cards) {
                    await window.api.createCard(savedDeck.id, card.front, card.back);
                }
                
                showNotification('Mazo guardado exitosamente!');
                
                // Dar puntos por completar mazo
                if (window.app) {
                    window.app.updateUserPoints(20);
                }
                
                // Ir a la sección de mazos después de un momento
                setTimeout(() => {
                    if (window.app) {
                        window.app.showSection('decks-section');
                    }
                }, 1500);
                
            } else {
                // Fallback: guardar en localStorage
                const savedDecks = JSON.parse(localStorage.getItem('minerva_decks') || '[]');
                deck.id = Date.now();
                savedDecks.push(deck);
                localStorage.setItem('minerva_decks', JSON.stringify(savedDecks));
                showNotification('Mazo guardado localmente!');
            }
            
        } catch (error) {
            console.error('Error guardando mazo:', error);
            showNotification('Error al guardar el mazo', 'error');
        }
    }

    // Cancelar edición
    function cancelEdit() {
        if (confirm('¿Estás seguro de que quieres cancelar? Se perderán los cambios no guardados.')) {
            // Resetear estado
            editorState.currentDeck = {
                title: '',
                description: '',
                cards: [{ front: 'Frente de la tarjeta', back: 'Reverso de la tarjeta' }]
            };
            editorState.currentCardIndex = 0;
            
            // Limpiar campos
            if (deckTitle) deckTitle.value = '';
            if (deckDescription) deckDescription.value = '';
            
            updateCardPreview();
            updateCardsList();
            showNotification('Edición cancelada');
        }
    }

    // Actualizar vista previa de la tarjeta
    function updateCardPreview() {
        const currentCard = editorState.currentDeck.cards[editorState.currentCardIndex];
        if (!currentCard) return;
        
        if (frontEditable) frontEditable.innerHTML = currentCard.front;
        if (backEditable) backEditable.innerHTML = currentCard.back;
    }

    // Actualizar lista de tarjetas
    function updateCardsList() {
        if (!cardsContainer) return;
        
        cardsContainer.innerHTML = '';
        
        editorState.currentDeck.cards.forEach((card, index) => {
            const cardItem = document.createElement('div');
            cardItem.className = `card-item ${index === editorState.currentCardIndex ? 'active' : ''}`;
            
            // Extraer texto plano para la vista previa
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = card.front;
            const previewText = tempDiv.textContent || tempDiv.innerText || 'Tarjeta vacía';
            
            cardItem.innerHTML = `
                <span class="card-number">${index + 1}</span>
                <div class="card-preview-mini">${previewText.substring(0, 30)}...</div>
                <div class="card-actions">
                    <button class="card-action-btn edit-btn" onclick="selectCard(${index})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="card-action-btn delete-btn" onclick="deleteCard(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            cardsContainer.appendChild(cardItem);
        });
    }

    // Seleccionar tarjeta
    window.selectCard = function(index) {
        // Guardar cambios de la tarjeta actual
        saveCardContent('front');
        saveCardContent('back');
        
        editorState.currentCardIndex = index;
        updateCardPreview();
        updateCardsList();
    };

    // Eliminar tarjeta
    window.deleteCard = function(index) {
        if (editorState.currentDeck.cards.length <= 1) {
            showNotification('Debe haber al menos una tarjeta', 'error');
            return;
        }
        
        if (confirm('¿Eliminar esta tarjeta?')) {
            editorState.currentDeck.cards.splice(index, 1);
            
            // Ajustar índice actual si es necesario
            if (editorState.currentCardIndex >= editorState.currentDeck.cards.length) {
                editorState.currentCardIndex = editorState.currentDeck.cards.length - 1;
            }
            
            updateCardPreview();
            updateCardsList();
            showNotification('Tarjeta eliminada');
        }
    };

    // Mostrar notificación
    function showNotification(message, type = 'success') {
        if (window.app && window.app.showNotification) {
            window.app.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }

    // Inicializar editor
    initEditor();

    console.log('🎨 Editor de tarjetas cargado');
});