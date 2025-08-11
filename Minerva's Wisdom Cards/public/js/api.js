// API Helper para conectar frontend con backend
class API {
    constructor() {
        this.baseURL = '/api';
        this.token = localStorage.getItem('auth_token');
    }

    // Configurar token de autenticación
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('auth_token', token);
        } else {
            localStorage.removeItem('auth_token');
        }
    }

    // Headers por defecto
    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };
        
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        
        return headers;
    }

    // Método genérico para realizar peticiones
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: this.getHeaders(),
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error en la petición');
            }

            return data;
        } catch (error) {
            console.error('Error en API:', error);
            throw error;
        }
    }

    // MÉTODOS DE AUTENTICACIÓN
    
    async register(username, email, password) {
        const response = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, email, password })
        });
        
        if (response.token) {
            this.setToken(response.token);
        }
        
        return response;
    }

    async login(email, password) {
        const response = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        
        if (response.token) {
            this.setToken(response.token);
        }
        
        return response;
    }

    logout() {
        this.setToken(null);
        window.location.reload();
    }

    // MÉTODOS DE MAZOS

    async getDecks() {
        return await this.request('/decks');
    }

    async createDeck(title, description, isPublic = false) {
        return await this.request('/decks', {
            method: 'POST',
            body: JSON.stringify({ 
                title, 
                description, 
                is_public: isPublic ? 1 : 0 
            })
        });
    }

    async updateDeck(deckId, updates) {
        return await this.request(`/decks/${deckId}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        });
    }

    async deleteDeck(deckId) {
        return await this.request(`/decks/${deckId}`, {
            method: 'DELETE'
        });
    }

    // MÉTODOS DE TARJETAS

    async getCards(deckId) {
        return await this.request(`/decks/${deckId}/cards`);
    }

    async createCard(deckId, frontContent, backContent, category = 'general') {
        return await this.request(`/decks/${deckId}/cards`, {
            method: 'POST',
            body: JSON.stringify({ 
                front_content: frontContent, 
                back_content: backContent, 
                category 
            })
        });
    }

    async updateCard(deckId, cardId, updates) {
        return await this.request(`/decks/${deckId}/cards/${cardId}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        });
    }

    async deleteCard(deckId, cardId) {
        return await this.request(`/decks/${deckId}/cards/${cardId}`, {
            method: 'DELETE'
        });
    }

    // MÉTODOS DE ESTUDIO

    async recordStudySession(cardId, rating, responseTime) {
        return await this.request('/study/record', {
            method: 'POST',
            body: JSON.stringify({ 
                card_id: cardId, 
                rating, 
                response_time: responseTime 
            })
        });
    }

    async getStudyCards(deckId) {
        return await this.request(`/study/cards/${deckId}`);
    }

    // MÉTODOS DE ANALYTICS

    async getAnalytics(timePeriod = 'week', deckId = null) {
        const params = new URLSearchParams({ time_period: timePeriod });
        if (deckId) params.append('deck_id', deckId);
        
        return await this.request(`/analytics?${params}`);
    }

    // MÉTODOS DE GAMIFICACIÓN

    async getUserStats() {
        return await this.request('/gamification/stats');
    }

    async getLeaderboard(period = 'weekly') {
        return await this.request(`/gamification/leaderboard?period=${period}`);
    }

    async getAchievements() {
        return await this.request('/gamification/achievements');
    }

    // MÉTODOS DE COLABORACIÓN

    async createGroup(name, description, isPrivate = false) {
        return await this.request('/groups', {
            method: 'POST',
            body: JSON.stringify({ 
                name, 
                description, 
                is_private: isPrivate ? 1 : 0 
            })
        });
    }

    async getUserGroups() {
        return await this.request('/groups');
    }

    async joinGroup(groupId) {
        return await this.request(`/groups/${groupId}/join`, {
            method: 'POST'
        });
    }

    async shareDecksWithGroup(groupId, deckIds) {
        return await this.request(`/groups/${groupId}/share-decks`, {
            method: 'POST',
            body: JSON.stringify({ deck_ids: deckIds })
        });
    }

    // Verificar si el usuario está autenticado
    isAuthenticated() {
        return !!this.token;
    }

    // Obtener información del usuario actual
    async getCurrentUser() {
        if (!this.isAuthenticated()) {
            throw new Error('Usuario no autenticado');
        }
        
        return await this.request('/auth/me');
    }
}

// Crear instancia global de la API
window.api = new API();

// Verificar autenticación al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    if (api.isAuthenticated()) {
        // Usuario logueado, mostrar interfaz principal
        showMainInterface();
    } else {
        // Mostrar formulario de login
        showAuthInterface();
    }
});

// Mostrar interfaz principal
function showMainInterface() {
    const userProfile = document.querySelector('.user-profile');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    
    if (userProfile && loginBtn && registerBtn) {
        userProfile.classList.remove('hidden');
        loginBtn.style.display = 'none';
        registerBtn.style.display = 'none';
    }
}

// Mostrar interfaz de autenticación
function showAuthInterface() {
    const userProfile = document.querySelector('.user-profile');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    
    if (userProfile && loginBtn && registerBtn) {
        userProfile.classList.add('hidden');
        loginBtn.style.display = 'block';
        registerBtn.style.display = 'block';
    }
}