document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const cardFront = document.querySelector('.card-front .card-content');
    const cardBack = document.querySelector('.card-back .card-content');
    const frontEditable = document.getElementById('front-editable');
    const backEditable = document.getElementById('back-editable');
    
    // Herramientas del frente
    const addTextBtn = document.getElementById('add-text-btn');
    const addImageBtn = document.getElementById('add-image-btn');
    const addAudioBtn = document.getElementById('add-audio-btn');
    const addVideoBtn = document.getElementById('add-video-btn');
    const addFormulaBtn = document.getElementById('add-formula-btn');
    
    // Herramientas del reverso
    const addTextBtnBack = document.getElementById('add-text-btn-back');
    const addImageBtnBack = document.getElementById('add-image-btn-back');
    const addAudioBtnBack = document.getElementById('add-audio-btn-back');
    const addVideoBtnBack = document.getElementById('add-video-btn-back');
    const addFormulaBtnBack = document.getElementById('add-formula-btn-back');
    
    const saveDeckBtn = document.getElementById('save-deck-btn');
    const deckTitle = document.getElementById('deck-title');
    const deckDescription = document.getElementById('deck-description');
    const addCardBtn = document.getElementById('add-card-btn');
    const cardsContainer = document.getElementById('cards-container');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    
    // Estado del editor
    let currentDeck = {
        title: '',
        cards: [{
            front: '',
            back: ''
        }],
        currentCardIndex: 0
    };
    
    // Biblioteca de medios
    let mediaLibrary = [];
    
    // Función para añadir texto
    textTool.addEventListener('click', () => {
        const activeCard = document.querySelector('.card-side.active-side .card-content');
        const textElement = document.createElement('div');
        textElement.className = 'editable-text';
        textElement.contentEditable = true;
        textElement.textContent = 'Haz clic para editar este texto';
        textElement.draggable = true;
        
        // Eventos para arrastrar
        textElement.addEventListener('dragstart', handleDragStart);
        
        // Eventos para edición
        textElement.addEventListener('focus', () => {
            if (textElement.textContent === 'Haz clic para editar este texto') {
                textElement.textContent = '';
            }
        });
        
        activeCard.appendChild(textElement);
        makeElementDraggable(textElement);
    });
    
    // Función para añadir imagen
    imageTool.addEventListener('click', () => {
        fileUpload.accept = 'image/*';
        fileUpload.click();
    });
    
    // Función para añadir audio
    audioTool.addEventListener('click', () => {
        fileUpload.accept = 'audio/*';
        fileUpload.click();
    });
    
    // Función para añadir video
    videoTool.addEventListener('click', () => {
        fileUpload.accept = 'video/*';
        fileUpload.click();
    });
    
    // Manejar la carga de archivos
    fileUpload.addEventListener('change', handleFileUpload);
    
    // Función para manejar la carga de archivos
    function handleFileUpload(e) {
        const files = e.target.files;
        if (!files.length) return;
        
        Array.from(files).forEach(file => {
            const reader = new FileReader();
            reader.onload = function(event) {
                const mediaItem = {
                    id: Date.now() + Math.random().toString(36).substr(2, 9),
                    type: file.type.split('/')[0],
                    name: file.name,
                    url: event.target.result
                };
                
                mediaLibrary.push(mediaItem);
                renderMediaItem(mediaItem);
            };
            reader.readAsDataURL(file);
        });
    }
    
    // Renderizar un elemento multimedia en la biblioteca
    function renderMediaItem(item) {
        const mediaElement = document.createElement('div');
        mediaElement.className = 'media-item';
        mediaElement.dataset.id = item.id;
        mediaElement.draggable = true;
        
        // Crear vista previa según el tipo de medio
        let preview;
        switch(item.type) {
            case 'image':
                preview = document.createElement('img');
                preview.src = item.url;
                preview.alt = item.name;
                break;
            case 'audio':
                preview = document.createElement('audio');
                preview.src = item.url;
                preview.controls = true;
                break;
            case 'video':
                preview = document.createElement('video');
                preview.src = item.url;
                preview.controls = true;
                break;
            default:
                preview = document.createElement('div');
                preview.textContent = item.name;
        }
        
        mediaElement.appendChild(preview);
        mediaItems.appendChild(mediaElement);
        
        // Eventos para arrastrar
        mediaElement.addEventListener('dragstart', handleDragStart);
    }
    
    // Función para manejar el inicio del arrastre
    function handleDragStart(e) {
        e.dataTransfer.setData('text/plain', e.target.dataset.id || 'text');
        e.dataTransfer.effectAllowed = 'copy';
        e.target.classList.add('dragging');
        
        // Guardar la posición inicial del ratón
        const rect = e.target.getBoundingClientRect();
        e.dataTransfer.setData('offset-x', (e.clientX - rect.left).toString());
        e.dataTransfer.setData('offset-y', (e.clientY - rect.top).toString());
    }
    
    // Función para manejar el fin del arrastre
    function handleDragEnd(e) {
        e.target.classList.remove('dragging');
    }
    
    // Hacer que un elemento sea arrastrable
    function makeElementDraggable(element) {
        // Permitir que el elemento sea arrastrable
        element.draggable = true;
        element.classList.add('draggable');
        
        // Añadir controles de edición
        const controls = document.createElement('div');
        controls.className = 'element-controls';
        
        const moveHandle = document.createElement('span');
        moveHandle.className = 'move-handle';
        moveHandle.innerHTML = '<i class="fas fa-arrows-alt"></i>';
        
        const deleteBtn = document.createElement('span');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
        deleteBtn.addEventListener('click', () => {
            element.remove();
        });
        
        controls.appendChild(moveHandle);
        controls.appendChild(deleteBtn);
        element.appendChild(controls);
        
        // Si es un elemento multimedia, añadir control de redimensionamiento
        if (element.classList.contains('media-wrapper')) {
            const resizeHandle = document.createElement('div');
            resizeHandle.className = 'resize-handle';
            resizeHandle.innerHTML = '<i class="fas fa-expand-arrows-alt"></i>';
            element.appendChild(resizeHandle);
            
            // Implementar redimensionamiento
            resizeHandle.addEventListener('mousedown', initResize);
        }
        
        // Eventos para mostrar/ocultar controles
        element.addEventListener('mouseenter', () => {
            controls.style.display = 'flex';
        });
        
        element.addEventListener('mouseleave', () => {
            controls.style.display = 'none';
        });
        
        // Eventos para arrastrar y soltar dentro de la tarjeta
        element.addEventListener('dragstart', handleDragStart);
        element.addEventListener('dragend', handleDragEnd);
        
        // Implementar movimiento manual con el ratón
        moveHandle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            initDrag(e, element);
        });
    }
    
    // Función para iniciar el arrastre manual
    function initDrag(e, element) {
        const startX = e.clientX;
        const startY = e.clientY;
        const startLeft = parseInt(element.style.left) || 0;
        const startTop = parseInt(element.style.top) || 0;
        
        function moveAt(x, y) {
            const parentRect = element.parentElement.getBoundingClientRect();
            const elementRect = element.getBoundingClientRect();
            
            // Calcular nuevas coordenadas dentro de los límites del contenedor
            const newLeft = Math.max(0, Math.min(parentRect.width - elementRect.width, startLeft + x - startX));
            const newTop = Math.max(0, Math.min(parentRect.height - elementRect.height, startTop + y - startY));
            
            element.style.left = newLeft + 'px';
            element.style.top = newTop + 'px';
        }
        
        function onMouseMove(e) {
            moveAt(e.clientX, e.clientY);
        }
        
        function onMouseUp() {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        }
        
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }
    
    // Función para iniciar el redimensionamiento
    function initResize(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const element = this.parentElement;
        const startX = e.clientX;
        const startY = e.clientY;
        const startWidth = parseInt(element.style.width) || element.offsetWidth;
        const startHeight = parseInt(element.style.height) || element.offsetHeight;
        
        function onMouseMove(e) {
            const width = startWidth + e.clientX - startX;
            const height = startHeight + e.clientY - startY;
            
            // Establecer tamaño mínimo
            element.style.width = Math.max(50, width) + 'px';
            element.style.height = Math.max(50, height) + 'px';
        }
        
        function onMouseUp() {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        }
        
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }
    
    // Configurar eventos de arrastrar y soltar en las tarjetas
    [cardFront, cardBack].forEach(card => {
        card.addEventListener('dragover', e => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            card.classList.add('drop-indicator');
        });
        
        card.addEventListener('dragleave', e => {
            card.classList.remove('drop-indicator');
        });
        
        card.addEventListener('drop', e => {
            e.preventDefault();
            card.classList.remove('drop-indicator');
            const id = e.dataTransfer.getData('text/plain');
            
            // Calcular la posición exacta donde soltar el elemento
            const offsetX = parseInt(e.dataTransfer.getData('offset-x')) || 0;
            const offsetY = parseInt(e.dataTransfer.getData('offset-y')) || 0;
            const cardRect = card.getBoundingClientRect();
            const left = e.clientX - cardRect.left - offsetX;
            const top = e.clientY - cardRect.top - offsetY;
            
            if (id === 'text') {
                // Si es un elemento de texto nuevo
                const textElement = document.createElement('div');
                textElement.className = 'editable-text';
                textElement.contentEditable = true;
                textElement.textContent = 'Haz clic para editar este texto';
                textElement.style.left = left + 'px';
                textElement.style.top = top + 'px';
                card.appendChild(textElement);
                makeElementDraggable(textElement);
            } else {
                // Si es un elemento de la biblioteca de medios
                const mediaItem = mediaLibrary.find(item => item.id === id);
                if (!mediaItem) return;
                
                let mediaElement;
                switch(mediaItem.type) {
                    case 'image':
                        mediaElement = document.createElement('img');
                        mediaElement.src = mediaItem.url;
                        mediaElement.alt = mediaItem.name;
                        mediaElement.className = 'card-image';
                        break;
                    case 'audio':
                        mediaElement = document.createElement('audio');
                        mediaElement.src = mediaItem.url;
                        mediaElement.controls = true;
                        mediaElement.className = 'card-audio';
                        break;
                    case 'video':
                        mediaElement = document.createElement('video');
                        mediaElement.src = mediaItem.url;
                        mediaElement.controls = true;
                        mediaElement.className = 'card-video';
                        break;
                }
                
                const wrapper = document.createElement('div');
                wrapper.className = 'media-wrapper';
                wrapper.style.left = left + 'px';
                wrapper.style.top = top + 'px';
                wrapper.appendChild(mediaElement);
                card.appendChild(wrapper);
                makeElementDraggable(wrapper);
            }
        });
    });
    
    // Guardar el mazo
    saveDeckBtn.addEventListener('click', () => {
        currentDeck.title = deckTitle.value || 'Mazo sin título';
        currentDeck.cards[currentDeck.currentCardIndex] = {
            front: cardFront.innerHTML,
            back: cardBack.innerHTML
        };
        
        // Aquí se enviaría al servidor
        console.log('Mazo guardado:', currentDeck);
        showNotification('Mazo guardado correctamente');
    });
    
    // Añadir nueva tarjeta
    addCardBtn.addEventListener('click', () => {
        // Guardar la tarjeta actual
        currentDeck.cards[currentDeck.currentCardIndex] = {
            front: cardFront.innerHTML,
            back: cardBack.innerHTML
        };
        
        // Crear nueva tarjeta
        currentDeck.cards.push({
            front: '',
            back: ''
        });
        
        // Actualizar índice
        currentDeck.currentCardIndex = currentDeck.cards.length - 1;
        
        // Limpiar editor
        cardFront.innerHTML = '<p>Frente de la tarjeta (haz clic para editar)</p>';
        cardBack.innerHTML = '<p>Reverso de la tarjeta (haz clic para editar)</p>';
        
        // Actualizar miniaturas
        updateCardThumbnails();
    });
    
    // Actualizar miniaturas de tarjetas
    function updateCardThumbnails() {
        // Limpiar miniaturas existentes (excepto el botón de añadir)
        const thumbnails = cardThumbnails.querySelectorAll('.card-thumb');
        thumbnails.forEach(thumb => thumb.remove());
        
        // Crear miniaturas para cada tarjeta
        currentDeck.cards.forEach((card, index) => {
            const thumbnail = document.createElement('div');
            thumbnail.className = 'card-thumb';
            if (index === currentDeck.currentCardIndex) {
                thumbnail.classList.add('active');
            }
            thumbnail.innerHTML = `<span>${index + 1}</span>`;
            
            // Evento para cambiar de tarjeta
            thumbnail.addEventListener('click', () => {
                // Guardar tarjeta actual
                currentDeck.cards[currentDeck.currentCardIndex] = {
                    front: cardFront.innerHTML,
                    back: cardBack.innerHTML
                };
                
                // Cambiar a la tarjeta seleccionada
                currentDeck.currentCardIndex = index;
                cardFront.innerHTML = currentDeck.cards[index].front || '<p>Frente de la tarjeta</p>';
                cardBack.innerHTML = currentDeck.cards[index].back || '<p>Reverso de la tarjeta</p>';
                
                // Actualizar clase activa
                document.querySelector('.card-thumb.active').classList.remove('active');
                thumbnail.classList.add('active');
            });
            
            // Insertar antes del botón de añadir
            cardThumbnails.insertBefore(thumbnail, addCardBtn);
        });
    }
    
    // Mostrar notificación
    function showNotification(message) {
        const toast = document.getElementById('notification-toast');
        const toastMessage = document.querySelector('.toast-message');
        
        toastMessage.textContent = message;
        toast.style.display = 'block';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }
});

function makeElementDraggable(element) {
    // Permitir que el elemento sea arrastrable
    element.draggable = true;
    element.classList.add('draggable');
    
    // Añadir controles de edición
    const controls = document.createElement('div');
    controls.className = 'element-controls';
    
    const moveHandle = document.createElement('span');
    moveHandle.className = 'move-handle';
    moveHandle.innerHTML = '<i class="fas fa-arrows-alt"></i>';
    
    const deleteBtn = document.createElement('span');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.addEventListener('click', () => {
        element.remove();
    });
    
    controls.appendChild(moveHandle);
    controls.appendChild(deleteBtn);
    element.appendChild(controls);
    
    // Si es un elemento multimedia, añadir control de redimensionamiento
    if (element.classList.contains('media-wrapper')) {
        const resizeHandle = document.createElement('div');
        resizeHandle.className = 'resize-handle';
        resizeHandle.innerHTML = '<i class="fas fa-expand-arrows-alt"></i>';
        element.appendChild(resizeHandle);
        
        // Implementar redimensionamiento
        resizeHandle.addEventListener('mousedown', initResize);
    }
    
    // Eventos para mostrar/ocultar controles
    element.addEventListener('mouseenter', () => {
        controls.style.display = 'flex';
    });
    
    element.addEventListener('mouseleave', () => {
        controls.style.display = 'none';
    });
    
    // Eventos para arrastrar y soltar dentro de la tarjeta
    element.addEventListener('dragstart', handleDragStart);
    element.addEventListener('dragend', handleDragEnd);
    
    // Implementar movimiento manual con el ratón
    moveHandle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        initDrag(e, element);
    });
    
    // Añadir controles para ordenar capas
    const bringToFrontBtn = document.createElement('span');
    bringToFrontBtn.className = 'layer-btn';
    bringToFrontBtn.innerHTML = '<i class="fas fa-level-up-alt"></i>';
    bringToFrontBtn.title = 'Traer al frente';
    bringToFrontBtn.addEventListener('click', () => {
        element.parentElement.appendChild(element); // Mover al final (frente)
    });
    
    const sendToBackBtn = document.createElement('span');
    sendToBackBtn.className = 'layer-btn';
    sendToBackBtn.innerHTML = '<i class="fas fa-level-down-alt"></i>';
    sendToBackBtn.title = 'Enviar al fondo';
    sendToBackBtn.addEventListener('click', () => {
        element.parentElement.prepend(element); // Mover al inicio (fondo)
    });
    
    controls.appendChild(bringToFrontBtn);
    controls.appendChild(sendToBackBtn);
    
    // Eventos para arrastrar y soltar dentro de la tarjeta
    element.addEventListener('dragstart', handleDragStart);
    element.addEventListener('dragend', handleDragEnd);
    
    // Implementar movimiento manual con el ratón
    moveHandle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        initDrag(e, element);
    });
}
