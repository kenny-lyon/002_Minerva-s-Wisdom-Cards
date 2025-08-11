document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const deckSelect = document.getElementById('deck-select');
    const startStudyBtn = document.getElementById('start-study-btn');
    const studyCard = document.querySelector('.study-card');
    const cardFront = document.querySelector('.study-card .card-front .card-content');
    const cardBack = document.querySelector('.study-card .card-back .card-content');
    const showAnswerBtn = document.getElementById('show-answer-btn');
    const ratingButtons = document.querySelector('.rating-buttons');
    const progressFill = document.querySelector('.progress-fill');
    const progressStats = document.querySelector('.progress-stats');
    
    // Estado del estudio
    let studySession = {
        deckId: null,
        cards: [],
        currentCardIndex: 0,
        startTime: null,
        cardsStudied: 0,
        correctAnswers: 0,
        responseTime: [] // Nuevo: Tiempo de respuesta para cada tarjeta
    };
    
    // Perfil de aprendizaje del usuario
    let userLearningProfile = {
        forgettingCurveRate: 0.1, // Tasa de olvido inicial (personalizable)
        averageResponseTime: 0,    // Tiempo promedio de respuesta
        difficultyFactors: {},     // Factores de dificultad por tema/categoría
        performanceHistory: [],    // Historial de rendimiento
        streakDays: 0,             // Días consecutivos de estudio
        lastStudyDate: null,       // Última fecha de estudio
        masteryThreshold: 0.8      // Umbral de dominio (personalizable)
    };
    
    // Cargar perfil de usuario desde localStorage
    function loadUserProfile() {
        const savedProfile = localStorage.getItem('userLearningProfile');
        if (savedProfile) {
            userLearningProfile = JSON.parse(savedProfile);
            
            // Convertir fechas de string a objetos Date
            if (userLearningProfile.lastStudyDate) {
                userLearningProfile.lastStudyDate = new Date(userLearningProfile.lastStudyDate);
            }
            
            // Actualizar streak si es necesario
            updateStudyStreak();
        }
    }
    
    // Guardar perfil de usuario en localStorage
    function saveUserProfile() {
        localStorage.setItem('userLearningProfile', JSON.stringify(userLearningProfile));
    }
    
    // Actualizar racha de estudio
    function updateStudyStreak() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (!userLearningProfile.lastStudyDate) {
            userLearningProfile.streakDays = 1;
        } else {
            const lastStudy = new Date(userLearningProfile.lastStudyDate);
            lastStudy.setHours(0, 0, 0, 0);
            
            const diffDays = Math.floor((today - lastStudy) / (1000 * 60 * 60 * 24));
            
            if (diffDays === 1) {
                // Día consecutivo
                userLearningProfile.streakDays++;
            } else if (diffDays > 1) {
                // Racha rota
                userLearningProfile.streakDays = 1;
            }
            // Si diffDays es 0, es el mismo día, no actualizamos la racha
        }
        
        userLearningProfile.lastStudyDate = today;
        saveUserProfile();
    }
    
    // Algoritmo de repetición espaciada adaptativa
    const adaptiveSpacedRepetition = {
        // Calcular el intervalo de repetición basado en la calificación y el perfil del usuario
        calculateInterval: function(card, rating, responseTime) {
            // Si es la primera vez que se estudia la tarjeta
            if (!card.repetitionData) {
                card.repetitionData = {
                    easeFactor: 2.5,      // Factor de facilidad inicial
                    interval: 0,           // Intervalo en días
                    repetitions: 0,        // Número de repeticiones
                    history: [],           // Historial de calificaciones
                    averageRating: 0,      // Calificación promedio
                    lastResponseTime: 0,   // Último tiempo de respuesta
                    difficulty: 0.5,       // Dificultad estimada (0-1)
                    category: card.category || 'general' // Categoría de la tarjeta
                };
            }
            
            const data = card.repetitionData;
            
            // Guardar calificación y tiempo de respuesta en el historial
            data.history.push({
                rating: rating,
                date: new Date(),
                responseTime: responseTime
            });
            
            // Actualizar tiempo de respuesta promedio
            data.lastResponseTime = responseTime;
            
            // Calcular calificación promedio
            const sum = data.history.reduce((acc, item) => acc + item.rating, 0);
            data.averageRating = sum / data.history.length;
            
            // Actualizar dificultad estimada basada en calificaciones y tiempo de respuesta
            data.difficulty = this.calculateCardDifficulty(data, responseTime);
            
            // Actualizar factor de dificultad por categoría
            this.updateCategoryDifficulty(data.category, rating);
            
            // Actualizar datos según la calificación (1-4)
            if (rating < 3) {
                // Si la respuesta fue difícil o medio, ajustar repeticiones
                if (rating === 1) {
                    // Muy difícil - reiniciar completamente
                    data.repetitions = 0;
                    data.interval = 0;
                } else {
                    // Difícil - reducir intervalo pero no reiniciar completamente
                    data.repetitions = Math.max(0, data.repetitions - 1);
                    data.interval = Math.max(1, Math.floor(data.interval * 0.5));
                }
            } else {
                // Si la respuesta fue fácil o muy fácil
                data.repetitions += 1;
                
                // Calcular nuevo intervalo
                if (data.repetitions === 1) {
                    data.interval = 1; // 1 día
                } else if (data.repetitions === 2) {
                    data.interval = 3; // 3 días
                } else {
                    // Para repeticiones posteriores, usar el factor de facilidad ajustado
                    const adjustedEaseFactor = this.getAdjustedEaseFactor(data);
                    data.interval = Math.round(data.interval * adjustedEaseFactor);
                }
            }
            
            // Aplicar ajuste basado en la curva de olvido personalizada
            data.interval = this.applyForgettingCurveAdjustment(data.interval, data.difficulty);
            
            // Actualizar factor de facilidad (mínimo 1.3)
            data.easeFactor = Math.max(
                1.3,
                data.easeFactor + (0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02))
            );
            
            // Calcular la próxima fecha de revisión
            const now = new Date();
            const nextReviewDate = new Date(now);
            nextReviewDate.setDate(now.getDate() + data.interval);
            
            card.nextReviewDate = nextReviewDate;
            
            // Actualizar historial de rendimiento del usuario
            this.updateUserPerformanceHistory(card, rating, responseTime);
            
            return card;
        },
        
        // Calcular la dificultad de una tarjeta basada en historial y tiempo de respuesta
        calculateCardDifficulty: function(data, responseTime) {
            // Peso para cada factor
            const ratingWeight = 0.7;
            const timeWeight = 0.3;
            
            // Dificultad basada en calificaciones (1 = difícil, 4 = fácil)
            const ratingDifficulty = 1 - ((data.averageRating - 1) / 3);
            
            // Dificultad basada en tiempo de respuesta
            let timeDifficulty = 0.5; // Valor predeterminado
            
            if (userLearningProfile.averageResponseTime > 0) {
                // Normalizar tiempo de respuesta comparado con el promedio del usuario
                timeDifficulty = Math.min(1, responseTime / (userLearningProfile.averageResponseTime * 2));
            }
            
            // Combinar factores
            return (ratingDifficulty * ratingWeight) + (timeDifficulty * timeWeight);
        },
        
        // Actualizar factor de dificultad por categoría
        updateCategoryDifficulty: function(category, rating) {
            if (!userLearningProfile.difficultyFactors[category]) {
                userLearningProfile.difficultyFactors[category] = {
                    sum: 0,
                    count: 0,
                    average: 0.5 // Valor inicial
                };
            }
            
            const factor = userLearningProfile.difficultyFactors[category];
            factor.sum += (5 - rating); // Invertir para que valores altos = más difícil
            factor.count += 1;
            factor.average = factor.sum / factor.count;
            
            saveUserProfile();
        },
        
        // Obtener factor de facilidad ajustado según perfil de usuario
        getAdjustedEaseFactor: function(data) {
            const baseEaseFactor = data.easeFactor;
            const category = data.category;
            
            // Ajustar según dificultad de la categoría
            let categoryAdjustment = 0;
            if (userLearningProfile.difficultyFactors[category]) {
                // Normalizar a un rango de -0.3 a +0.3
                const normalizedDifficulty = (userLearningProfile.difficultyFactors[category].average - 2) / 3;
                categoryAdjustment = -normalizedDifficulty * 0.3;
            }
            
            // Ajustar según racha de estudio (bonificación por consistencia)
            const streakBonus = Math.min(0.2, userLearningProfile.streakDays * 0.01);
            
            return baseEaseFactor + categoryAdjustment + streakBonus;
        },
        
        // Aplicar ajuste basado en la curva de olvido personalizada
        applyForgettingCurveAdjustment: function(interval, difficulty) {
            // Tasa de olvido personalizada (menor = retención más larga)
            const forgettingRate = userLearningProfile.forgettingCurveRate;
            
            // Ajustar intervalo según dificultad y tasa de olvido
            // Para tarjetas difíciles, reducir el intervalo
            const difficultyFactor = 1 - (difficulty * 0.5);
            
            // Aplicar fórmula de Ebbinghaus modificada
            return Math.max(1, Math.round(interval * difficultyFactor * (1 / forgettingRate)));
        },
        
        // Actualizar historial de rendimiento del usuario
        updateUserPerformanceHistory: function(card, rating, responseTime) {
            // Añadir entrada al historial
            userLearningProfile.performanceHistory.push({
                cardId: card.id,
                category: card.repetitionData.category,
                rating: rating,
                responseTime: responseTime,
                date: new Date(),
                interval: card.repetitionData.interval
            });
            
            // Limitar tamaño del historial
            if (userLearningProfile.performanceHistory.length > 1000) {
                userLearningProfile.performanceHistory = 
                    userLearningProfile.performanceHistory.slice(-1000);
            }
            
            // Actualizar tiempo promedio de respuesta
            this.updateAverageResponseTime();
            
            // Actualizar tasa de olvido basada en rendimiento
            this.updateForgettingRate();
            
            saveUserProfile();
        },
        
        // Actualizar tiempo promedio de respuesta
        updateAverageResponseTime: function() {
            const recentEntries = userLearningProfile.performanceHistory.slice(-50);
            if (recentEntries.length === 0) return;
            
            const sum = recentEntries.reduce((acc, entry) => acc + entry.responseTime, 0);
            userLearningProfile.averageResponseTime = sum / recentEntries.length;
        },
        
        // Actualizar tasa de olvido basada en rendimiento
        updateForgettingRate: function() {
            const recentEntries = userLearningProfile.performanceHistory.slice(-100);
            if (recentEntries.length < 20) return; // Necesitamos suficientes datos
            
            // Calcular tasa de retención (porcentaje de respuestas correctas)
            const correctCount = recentEntries.filter(entry => entry.rating >= 3).length;
            const retentionRate = correctCount / recentEntries.length;
            
            // Ajustar tasa de olvido basada en retención
            // Si la retención es alta, reducir la tasa de olvido (intervalos más largos)
            // Si la retención es baja, aumentar la tasa de olvido (intervalos más cortos)
            if (retentionRate > userLearningProfile.masteryThreshold + 0.1) {
                // Retención muy buena, reducir tasa de olvido (intervalos más largos)
                userLearningProfile.forgettingCurveRate = Math.max(
                    0.05, 
                    userLearningProfile.forgettingCurveRate - 0.01
                );
            } else if (retentionRate < userLearningProfile.masteryThreshold - 0.1) {
                // Retención baja, aumentar tasa de olvido (intervalos más cortos)
                userLearningProfile.forgettingCurveRate = Math.min(
                    0.3, 
                    userLearningProfile.forgettingCurveRate + 0.01
                );
            }
        },
        
        // Ordenar tarjetas por prioridad de estudio
        sortCardsByPriority: function(cards) {
            return cards.sort((a, b) => {
                // Primero, tarjetas vencidas o sin fecha de revisión
                const now = new Date();
                const aOverdue = !a.nextReviewDate || a.nextReviewDate <= now;
                const bOverdue = !b.nextReviewDate || b.nextReviewDate <= now;
                
                if (aOverdue && !bOverdue) return -1;
                if (!aOverdue && bOverdue) return 1;
                
                // Si ambas están vencidas o no vencidas, ordenar por dificultad
                if (a.repetitionData && b.repetitionData) {
                    return b.repetitionData.difficulty - a.repetitionData.difficulty;
                }
                
                // Si alguna no tiene datos de repetición, ponerla primero
                if (!a.repetitionData) return -1;
                if (!b.repetitionData) return 1;
                
                // Finalmente, ordenar por fecha de revisión
                return a.nextReviewDate - b.nextReviewDate;
            });
        },
        
        // Identificar tarjetas difíciles que necesitan más repaso
        identifyDifficultCards: function(cards) {
            return cards.filter(card => {
                if (!card.repetitionData) return false;
                
                // Criterios para considerar una tarjeta difícil:
                // 1. Calificación promedio baja
                // 2. Alta dificultad estimada
                // 3. Historial de respuestas incorrectas recientes
                
                const data = card.repetitionData;
                const recentHistory = data.history.slice(-3);
                const recentLowRatings = recentHistory.filter(h => h.rating < 3).length;
                
                return data.averageRating < 2.5 || 
                       data.difficulty > 0.7 || 
                       (recentHistory.length >= 3 && recentLowRatings >= 2);
            });
        },
        
        // Generar recomendaciones de estudio personalizadas
        generateStudyRecommendations: function() {
            const recommendations = {
                difficultCategories: [],
                suggestedStudyTime: 0,
                masteryProgress: {}
            };
            
            // Identificar categorías difíciles
            const categories = Object.keys(userLearningProfile.difficultyFactors);
            recommendations.difficultCategories = categories
                .filter(cat => {
                    const factor = userLearningProfile.difficultyFactors[cat];
                    return factor.average > 2.5 && factor.count >= 5;
                })
                .sort((a, b) => {
                    return userLearningProfile.difficultyFactors[b].average - 
                           userLearningProfile.difficultyFactors[a].average;
                });
            
            // Calcular tiempo de estudio sugerido basado en tarjetas pendientes
            // y nivel de dificultad
            const pendingCards = this.getPendingCardsCount();
            const avgDifficulty = this.getAverageDifficulty();
            recommendations.suggestedStudyTime = Math.ceil(pendingCards * (1 + avgDifficulty) * 0.5);
            
            // Calcular progreso de dominio por categoría
            categories.forEach(cat => {
                const factor = userLearningProfile.difficultyFactors[cat];
                if (factor.count >= 5) {
                    // Invertir la escala para que 100% = dominio completo
                    const masteryScore = Math.max(0, Math.min(100, 
                        (1 - ((factor.average - 1) / 3)) * 100
                    ));
                    recommendations.masteryProgress[cat] = Math.round(masteryScore);
                }
            });
            
            return recommendations;
        },
        
        // Obtener conteo de tarjetas pendientes (simulado)
        getPendingCardsCount: function() {
            // En producción, esto consultaría la base de datos
            return 15;
        },
        
        // Obtener dificultad promedio de todas las categorías
        getAverageDifficulty: function() {
            const categories = Object.keys(userLearningProfile.difficultyFactors);
            if (categories.length === 0) return 0.5;
            
            let sum = 0;
            let count = 0;
            
            categories.forEach(cat => {
                const factor = userLearningProfile.difficultyFactors[cat];
                if (factor.count > 0) {
                    sum += factor.average;
                    count++;
                }
            });
            
            return count > 0 ? (sum / count - 1) / 3 : 0.5;
        }
    };
    
    // Cargar mazos disponibles
    function loadDecks() {
        // Verificar que el elemento existe
        if (!deckSelect) {
            console.log('Study: elemento deck-select no encontrado');
            return;
        }
        
        // Simulación - En producción, esto cargaría desde el servidor
        const decks = [
            { id: 1, title: 'Mazo de Ejemplo 1' },
            { id: 2, title: 'Mazo de Ejemplo 2' }
        ];
        
        // Limpiar select
        deckSelect.innerHTML = '<option value="">Selecciona un mazo</option>';
        
        // Añadir opciones
        decks.forEach(deck => {
            const option = document.createElement('option');
            option.value = deck.id;
            option.textContent = deck.title;
            deckSelect.appendChild(option);
        });
    }
    
    // Iniciar sesión de estudio
    if (startStudyBtn) {
        startStudyBtn.addEventListener('click', () => {
        if (!deckSelect) {
            alert('Error: No se encontró el selector de mazos');
            return;
        }
        
        const deckId = deckSelect.value;
        if (!deckId) {
            alert('Por favor, selecciona un mazo para estudiar');
            return;
        }
        
        // Iniciar sesión
        studySession = {
            deckId,
            cards: [],
            currentCardIndex: 0,
            startTime: new Date(),
            cardsStudied: 0,
            correctAnswers: 0,
            responseTime: []
        };
        
        // Actualizar racha de estudio
        updateStudyStreak();
        
        // Cargar tarjetas del mazo
        loadDeckCards(deckId);
        });
    }
    
    // Cargar tarjetas del mazo seleccionado
    function loadDeckCards(deckId) {
        // Simulación - En producción, esto cargaría desde el servidor
        const cards = [
            {
                id: 1,
                front: '<p>¿Cuál es la capital de Francia?</p>',
                back: '<p>París</p>',
                repetitionData: null,
                nextReviewDate: null,
                category: 'geografía'
            },
            {
                id: 2,
                front: '<p>¿Cuál es el río más largo del mundo?</p>',
                back: '<p>El Nilo</p>',
                repetitionData: null,
                nextReviewDate: null,
                category: 'geografía'
            },
            {
                id: 3,
                front: '<p>¿Quién pintó La Mona Lisa?</p>',
                back: '<p>Leonardo da Vinci</p>',
                repetitionData: null,
                nextReviewDate: null,
                category: 'arte'
            }
        ];
        
        // Ordenar tarjetas por prioridad
        studySession.cards = adaptiveSpacedRepetition.sortCardsByPriority(cards);
        
        // Mostrar primera tarjeta
        showCurrentCard();
        
        // Iniciar temporizador para medir tiempo de respuesta
        studySession.cardStartTime = new Date();
    }
    
    // Mostrar la tarjeta actual
    function showCurrentCard() {
        if (studySession.cards.length === 0) {
            cardFront.innerHTML = '<p>No hay tarjetas disponibles para estudiar</p>';
            cardBack.innerHTML = '';
            showAnswerBtn.style.display = 'none';
            ratingButtons.style.display = 'none';
            return;
        }
        
        const currentCard = studySession.cards[studySession.currentCardIndex];
        
        // Mostrar frente de la tarjeta
        cardFront.innerHTML = currentCard.front;
        cardBack.innerHTML = currentCard.back;
        
        // Mostrar solo el frente inicialmente
        document.querySelector('.card-front').classList.add('active-side');
        document.querySelector('.card-back').classList.remove('active-side');
        
        // Configurar botones
        showAnswerBtn.style.display = 'block';
        ratingButtons.style.display = 'none';
        
        // Actualizar progreso
        updateProgress();
        
        // Iniciar temporizador para esta tarjeta
        studySession.cardStartTime = new Date();
    }
    
    // Mostrar respuesta
    if (showAnswerBtn) {
        showAnswerBtn.addEventListener('click', () => {
        // Mostrar reverso de la tarjeta
        document.querySelector('.card-front').classList.remove('active-side');
        document.querySelector('.card-back').classList.add('active-side');
        
        // Cambiar botones
        showAnswerBtn.style.display = 'none';
        ratingButtons.style.display = 'flex';
        
        // Calcular tiempo de respuesta
        const responseTime = (new Date() - studySession.cardStartTime) / 1000;
        studySession.responseTime[studySession.currentCardIndex] = responseTime;
        });
    }
    
    // Manejar calificación de tarjeta
    if (ratingButtons) {
        ratingButtons.addEventListener('click', (e) => {
        if (!e.target.classList.contains('rating-btn')) return;
        
        const rating = parseInt(e.target.dataset.rating);
        const currentCard = studySession.cards[studySession.currentCardIndex];
        const responseTime = studySession.responseTime[studySession.currentCardIndex] || 10; // Valor predeterminado
        
        // Aplicar algoritmo de repetición espaciada adaptativa
        adaptiveSpacedRepetition.calculateInterval(currentCard, rating, responseTime);
        
        // Actualizar estadísticas
        studySession.cardsStudied++;
        if (rating >= 3) studySession.correctAnswers++;
        
        // Pasar a la siguiente tarjeta
        studySession.currentCardIndex++;
        
        // Si hemos terminado todas las tarjetas, mostrar resumen
        if (studySession.currentCardIndex >= studySession.cards.length) {
            showStudySessionSummary();
        } else {
            showCurrentCard();
        }
        });
    }
    
    // Actualizar barra de progreso
    function updateProgress() {
        const progress = (studySession.cardsStudied / studySession.cards.length) * 100;
        progressFill.style.width = `${progress}%`;
        
        // Actualizar estadísticas
        const statsText = `${studySession.cardsStudied}/${studySession.cards.length} tarjetas`;
        const elapsedTime = Math.floor((new Date() - studySession.startTime) / 1000);
        const minutes = Math.floor(elapsedTime / 60);
        const seconds = elapsedTime % 60;
        const timeText = `Tiempo: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        progressStats.innerHTML = `<span>${statsText}</span><span>${timeText}</span>`;
    }
    
    // Mostrar resumen de la sesión de estudio
    function showStudySessionSummary() {
        const accuracy = Math.round((studySession.correctAnswers / studySession.cardsStudied) * 100);
        const elapsedTime = Math.floor((new Date() - studySession.startTime) / 1000);
        const minutes = Math.floor(elapsedTime / 60);
        const seconds = elapsedTime % 60;
        
        // Obtener recomendaciones de estudio
        const recommendations = adaptiveSpacedRepetition.generateStudyRecommendations();
        
        // Identificar tarjetas difíciles
        const difficultCards = adaptiveSpacedRepetition.identifyDifficultCards(studySession.cards);
        
        cardFront.innerHTML = `
            <div class="session-summary">
                <h3>¡Sesión Completada!</h3>
                <div class="summary-stats">
                    <div class="stat">
                        <span class="stat-value">${studySession.cardsStudied}</span>
                        <span class="stat-label">Tarjetas Estudiadas</span>
                    </div>
                    <div class="stat">
                        <span class="stat-value">${accuracy}%</span>
                        <span class="stat-label">Precisión</span>
                    </div>
                    <div class="stat">
                        <span class="stat-value">${minutes}:${seconds.toString().padStart(2, '0')}</span>
                        <span class="stat-label">Tiempo Total</span>
                    </div>
                    <div class="stat">
                        <span class="stat-value">${userLearningProfile.streakDays}</span>
                        <span class="stat-label">Días Consecutivos</span>
                    </div>
                </div>
                
                ${difficultCards.length > 0 ? `
                <div class="difficult-cards">
                    <h4>Tarjetas que necesitan más repaso:</h4>
                    <ul>
                        ${difficultCards.map(card => `<li>${card.front.replace(/<[^>]*>/g, '').substring(0, 50)}...</li>`).join('')}
                    </ul>
                </div>
                ` : ''}
                
                ${recommendations.difficultCategories.length > 0 ? `
                <div class="recommendations">
                    <h4>Recomendaciones:</h4>
                    <p>Enfócate en estudiar estas categorías: ${recommendations.difficultCategories.slice(0, 3).join(', ')}</p>
                    <p>Tiempo de estudio recomendado: ${recommendations.suggestedStudyTime} minutos</p>
                </div>
                ` : ''}
                
                <button class="btn primary-btn" id="finish-study-btn">Finalizar</button>
            </div>
        `;
        
        cardBack.innerHTML = '';
        showAnswerBtn.style.display = 'none';
        ratingButtons.style.display = 'none';
        
        // Evento para el botón de finalizar
        document.getElementById('finish-study-btn').addEventListener('click', () => {
            // Reiniciar la vista de estudio
            cardFront.innerHTML = '<p>Selecciona un mazo para comenzar a estudiar</p>';
            progressFill.style.width = '0%';
            progressStats.innerHTML = '<span>0/0 tarjetas</span><span>Tiempo: 00:00</span>';
        });
    }
    
    // Cargar perfil de usuario al iniciar
    loadUserProfile();
    
    // Cargar mazos al iniciar
    loadDecks();
});