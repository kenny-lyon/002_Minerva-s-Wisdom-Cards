// API Simple para funcionar sin servidor - Solo localStorage
class SimpleAPI {
    constructor() {
        this.baseURL = '/api';
        
        // Inicializar datos locales si no existen
        this.initLocalData();
    }

    // Inicializar datos locales
    initLocalData() {
        if (!localStorage.getItem('minerva_decks')) {
            localStorage.setItem('minerva_decks', JSON.stringify([]));
        }
        if (!localStorage.getItem('minerva_cards')) {
            localStorage.setItem('minerva_cards', JSON.stringify([]));
        }
        if (!localStorage.getItem('minerva_repetitions')) {
            localStorage.setItem('minerva_repetitions', JSON.stringify([]));
        }
        if (!localStorage.getItem('minerva_history')) {
            localStorage.setItem('minerva_history', JSON.stringify([]));
        }
        if (!localStorage.getItem('minerva_nextIds')) {
            localStorage.setItem('minerva_nextIds', JSON.stringify({
                decks: 1,
                cards: 1,
                repetitions: 1,
                history: 1
            }));
        }
    }

    // Obtener siguiente ID
    getNextId(type) {
        const nextIds = JSON.parse(localStorage.getItem('minerva_nextIds'));
        const id = nextIds[type];
        nextIds[type] = id + 1;
        localStorage.setItem('minerva_nextIds', JSON.stringify(nextIds));
        return id;
    }

    // Simulación de petición async
    async request(endpoint, options = {}) {
        // Simular delay de red
        await new Promise(resolve => setTimeout(resolve, 100));
        
        try {
            // Simular respuesta según endpoint
            if (endpoint === '/decks' && options.method === 'GET') {
                return this.getDecks();
            } else if (endpoint === '/decks' && options.method === 'POST') {
                const data = JSON.parse(options.body);
                return this.createDeck(data.title, data.description);
            } else if (endpoint.match(/^\/decks\/\d+\/cards$/)) {
                const deckId = parseInt(endpoint.match(/\/decks\/(\d+)\/cards/)[1]);
                if (options.method === 'GET') {
                    return this.getCards(deckId);
                } else if (options.method === 'POST') {
                    const data = JSON.parse(options.body);
                    return this.createCard(deckId, data.front_content, data.back_content, data.category);
                }
            } else if (endpoint === '/study/record' && options.method === 'POST') {
                const data = JSON.parse(options.body);
                return this.recordStudySession(data.card_id, data.rating, data.response_time);
            } else if (endpoint.startsWith('/analytics')) {
                return this.getAnalytics();
            }
            
            throw new Error('Endpoint no encontrado');
        } catch (error) {
            throw error;
        }
    }

    // MÉTODOS DE MAZOS

    async getDecks() {
        const decks = JSON.parse(localStorage.getItem('minerva_decks'));
        const cards = JSON.parse(localStorage.getItem('minerva_cards'));
        
        return decks.map(deck => ({
            ...deck,
            card_count: cards.filter(card => card.deck_id === deck.id).length
        })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    async createDeck(title, description = '') {
        if (!title) {
            throw new Error('Título del mazo requerido');
        }

        const decks = JSON.parse(localStorage.getItem('minerva_decks'));
        const newDeck = {
            id: this.getNextId('decks'),
            title,
            description,
            created_at: new Date().toISOString(),
            card_count: 0
        };

        decks.push(newDeck);
        localStorage.setItem('minerva_decks', JSON.stringify(decks));
        return newDeck;
    }

    async updateDeck(deckId, updates) {
        const decks = JSON.parse(localStorage.getItem('minerva_decks'));
        const deckIndex = decks.findIndex(d => d.id === deckId);
        
        if (deckIndex === -1) {
            throw new Error('Mazo no encontrado');
        }

        decks[deckIndex] = { ...decks[deckIndex], ...updates };
        localStorage.setItem('minerva_decks', JSON.stringify(decks));
        return decks[deckIndex];
    }

    async deleteDeck(deckId) {
        const decks = JSON.parse(localStorage.getItem('minerva_decks'));
        const cards = JSON.parse(localStorage.getItem('minerva_cards'));
        const repetitions = JSON.parse(localStorage.getItem('minerva_repetitions'));

        // Eliminar mazo
        const filteredDecks = decks.filter(d => d.id !== deckId);
        localStorage.setItem('minerva_decks', JSON.stringify(filteredDecks));

        // Eliminar tarjetas del mazo
        const filteredCards = cards.filter(c => c.deck_id !== deckId);
        localStorage.setItem('minerva_cards', JSON.stringify(filteredCards));

        // Eliminar repeticiones de las tarjetas
        const cardIds = cards.filter(c => c.deck_id === deckId).map(c => c.id);
        const filteredRepetitions = repetitions.filter(r => !cardIds.includes(r.card_id));
        localStorage.setItem('minerva_repetitions', JSON.stringify(filteredRepetitions));

        return { message: 'Mazo eliminado exitosamente' };
    }

    // MÉTODOS DE TARJETAS

    async getCards(deckId) {
        const cards = JSON.parse(localStorage.getItem('minerva_cards'));
        const repetitions = JSON.parse(localStorage.getItem('minerva_repetitions'));

        return cards
            .filter(card => card.deck_id === deckId)
            .map(card => {
                const repetition = repetitions.find(r => r.card_id === card.id);
                return { ...card, ...repetition };
            })
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    }

    async createCard(deckId, frontContent, backContent, category = 'general') {
        if (!frontContent || !backContent) {
            throw new Error('Contenido del frente y reverso requeridos');
        }

        const cards = JSON.parse(localStorage.getItem('minerva_cards'));
        const newCard = {
            id: this.getNextId('cards'),
            deck_id: deckId,
            front_content: frontContent,
            back_content: backContent,
            category,
            created_at: new Date().toISOString()
        };

        cards.push(newCard);
        localStorage.setItem('minerva_cards', JSON.stringify(cards));
        
        // Dar puntos por crear tarjeta
        if (window.app) {
            window.app.updateUserPoints(5);
        }
        
        return newCard;
    }

    async updateCard(deckId, cardId, updates) {
        const cards = JSON.parse(localStorage.getItem('minerva_cards'));
        const cardIndex = cards.findIndex(c => c.id === cardId && c.deck_id === deckId);
        
        if (cardIndex === -1) {
            throw new Error('Tarjeta no encontrada');
        }

        cards[cardIndex] = { ...cards[cardIndex], ...updates };
        localStorage.setItem('minerva_cards', JSON.stringify(cards));
        return cards[cardIndex];
    }

    async deleteCard(deckId, cardId) {
        const cards = JSON.parse(localStorage.getItem('minerva_cards'));
        const repetitions = JSON.parse(localStorage.getItem('minerva_repetitions'));

        // Eliminar tarjeta
        const filteredCards = cards.filter(c => !(c.id === cardId && c.deck_id === deckId));
        localStorage.setItem('minerva_cards', JSON.stringify(filteredCards));

        // Eliminar repeticiones de la tarjeta
        const filteredRepetitions = repetitions.filter(r => r.card_id !== cardId);
        localStorage.setItem('minerva_repetitions', JSON.stringify(filteredRepetitions));

        return { message: 'Tarjeta eliminada exitosamente' };
    }

    // MÉTODOS DE ESTUDIO

    async recordStudySession(cardId, rating, responseTime) {
        const repetitions = JSON.parse(localStorage.getItem('minerva_repetitions'));
        const history = JSON.parse(localStorage.getItem('minerva_history'));

        // Buscar o crear datos de repetición
        let repetitionIndex = repetitions.findIndex(r => r.card_id === cardId);
        
        if (repetitionIndex === -1) {
            const newRepetition = {
                id: this.getNextId('repetitions'),
                card_id: cardId,
                ease_factor: 2.5,
                interval_days: 0,
                repetitions: 0,
                difficulty: 0.5,
                average_rating: 0,
                last_response_time: 0,
                next_review_date: null,
                last_reviewed: null
            };
            repetitions.push(newRepetition);
            repetitionIndex = repetitions.length - 1;
        }

        const repetition = repetitions[repetitionIndex];

        // Algoritmo de repetición espaciada simplificado
        if (rating >= 3) {
            repetition.repetitions += 1;
            if (repetition.repetitions === 1) {
                repetition.interval_days = 1;
            } else if (repetition.repetitions === 2) {
                repetition.interval_days = 6;
            } else {
                repetition.interval_days = Math.round(repetition.interval_days * repetition.ease_factor);
            }
        } else {
            repetition.repetitions = 0;
            repetition.interval_days = 1;
        }

        // Ajustar factor de facilidad
        repetition.ease_factor = Math.max(1.3, 
            repetition.ease_factor + (0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02)));

        // Calcular próxima fecha
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + repetition.interval_days);
        repetition.next_review_date = nextDate.toISOString().split('T')[0];
        repetition.last_reviewed = new Date().toISOString();
        repetition.last_response_time = responseTime;

        // Agregar al historial
        const historyEntry = {
            id: this.getNextId('history'),
            card_id: cardId,
            rating,
            response_time: responseTime,
            reviewed_at: new Date().toISOString()
        };
        history.push(historyEntry);

        // Guardar cambios
        localStorage.setItem('minerva_repetitions', JSON.stringify(repetitions));
        localStorage.setItem('minerva_history', JSON.stringify(history));

        // Dar puntos por estudiar
        if (window.app) {
            window.app.updateUserPoints(rating >= 3 ? 2 : 1);
            window.app.updateStreak();
        }

        return { message: 'Sesión registrada exitosamente', repetition };
    }

    async getStudyCards(deckId) {
        const cards = await this.getCards(deckId);
        const now = new Date();
        
        // Filtrar tarjetas que necesitan revisión
        return cards.filter(card => {
            if (!card.next_review_date) return true; // Nueva tarjeta
            return new Date(card.next_review_date) <= now; // Tarjeta vencida
        }).sort((a, b) => {
            // Priorizar por fecha de revisión
            if (!a.next_review_date) return -1;
            if (!b.next_review_date) return 1;
            return new Date(a.next_review_date) - new Date(b.next_review_date);
        });
    }

    // MÉTODOS DE ANALYTICS

    async getAnalytics(timePeriod = 'week') {
        const history = JSON.parse(localStorage.getItem('minerva_history'));
        const cards = JSON.parse(localStorage.getItem('minerva_cards'));
        const decks = JSON.parse(localStorage.getItem('minerva_decks'));

        // Calcular período
        let days;
        switch(timePeriod) {
            case 'week': days = 7; break;
            case 'month': days = 30; break;
            case 'year': days = 365; break;
            default: days = 7;
        }

        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - days);

        // Filtrar historial del período
        const periodHistory = history.filter(entry => {
            const entryDate = new Date(entry.reviewed_at);
            return entryDate >= startDate && entryDate <= endDate;
        });

        return {
            totalCards: cards.length,
            totalDecks: decks.length,
            cardsStudied: periodHistory.length,
            studyTime: periodHistory.reduce((sum, entry) => sum + (entry.response_time || 0), 0),
            retentionRate: periodHistory.length > 0 ? 
                Math.round((periodHistory.filter(e => e.rating >= 3).length / periodHistory.length) * 100) : 0,
            streak: window.app ? window.app.getCurrentUser().streak : 0,
            studyHistory: periodHistory
        };
    }

    // Métodos de compatibilidad
    isAuthenticated() { return true; }
    setToken() { /* No hacer nada */ }
    logout() { /* No hacer nada */ }
}

// Crear instancia global
window.api = new SimpleAPI();