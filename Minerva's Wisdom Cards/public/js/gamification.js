document.addEventListener('DOMContentLoaded', () => {
    // Sistema de gamificación
    const gamification = {
        // Puntos por diferentes acciones
        points: {
            CREATE_CARD: 5,
            COMPLETE_DECK: 20,
            STUDY_SESSION: 10,
            CORRECT_ANSWER: 2,
            DAILY_STREAK: 15,
            SHARE_DECK: 10,
            JOIN_GROUP: 5,
            WIN_COMPETITION: 50,
            COMPLETE_CHALLENGE: 25,
            PERFECT_WEEK: 30
        },
        
        // Niveles de usuario
        levels: [
            { level: 1, name: "Novato", pointsRequired: 0 },
            { level: 2, name: "Aprendiz", pointsRequired: 100 },
            { level: 3, name: "Estudiante", pointsRequired: 300 },
            { level: 4, name: "Erudito", pointsRequired: 600 },
            { level: 5, name: "Sabio", pointsRequired: 1000 },
            { level: 6, name: "Maestro", pointsRequired: 1500 },
            { level: 7, name: "Filósofo", pointsRequired: 2200 },
            { level: 8, name: "Iluminado", pointsRequired: 3000 },
            { level: 9, name: "Minerva", pointsRequired: 4000 }
        ],
        
        // Logros disponibles
        achievements: [
            { id: 'first_card', name: 'Primera Tarjeta', description: 'Crea tu primera tarjeta', icon: 'fa-edit' },
            { id: 'first_deck', name: 'Primer Mazo', description: 'Completa tu primer mazo', icon: 'fa-layer-group' },
            { id: 'study_streak_3', name: 'Racha de Estudio', description: 'Estudia 3 días consecutivos', icon: 'fa-calendar-check' },
            { id: 'study_streak_7', name: 'Hábito de Estudio', description: 'Estudia 7 días consecutivos', icon: 'fa-calendar-week' },
            { id: 'study_streak_30', name: 'Maestro de la Constancia', description: 'Estudia 30 días consecutivos', icon: 'fa-calendar-star' },
            { id: 'perfect_session', name: 'Sesión Perfecta', description: 'Completa una sesión con 100% de aciertos', icon: 'fa-award' },
            { id: 'share_deck', name: 'Compartiendo Conocimiento', description: 'Comparte un mazo con otros usuarios', icon: 'fa-share-alt' },
            { id: 'join_group', name: 'Aprendizaje Social', description: 'Únete a un grupo de estudio', icon: 'fa-users' },
            { id: 'create_10_cards', name: 'Creador de Contenido', description: 'Crea 10 tarjetas', icon: 'fa-pencil-alt' },
            { id: 'create_50_cards', name: 'Autor Prolífico', description: 'Crea 50 tarjetas', icon: 'fa-pen-fancy' },
            { id: 'study_100_cards', name: 'Estudioso', description: 'Estudia 100 tarjetas', icon: 'fa-graduation-cap' },
            { id: 'study_500_cards', name: 'Erudito', description: 'Estudia 500 tarjetas', icon: 'fa-brain' }
        ],
        
        // Otorgar puntos al usuario
        awardPoints: function(actionType, userId) {
            if (!this.points[actionType]) return 0;
            
            const pointsEarned = this.points[actionType];
            const currentPoints = this.getUserPoints(userId);
            const newPoints = currentPoints + pointsEarned;
            localStorage.setItem(`user_${userId}_points`, newPoints);
            
            this.checkLevelUp(userId, currentPoints, newPoints);
            this.checkAchievements(userId, actionType);
            
            return pointsEarned;
        },
        
        getUserPoints: function(userId) {
            return parseInt(localStorage.getItem(`user_${userId}_points`) || '0');
        },
        
        checkLevelUp: function(userId, oldPoints, newPoints) {
            const oldLevel = this.getUserLevel(oldPoints);
            const newLevel = this.getUserLevel(newPoints);
            
            if (newLevel.level > oldLevel.level) {
                this.showLevelUpNotification(newLevel);
            }
        },
        
        getUserLevel: function(points) {
            for (let i = this.levels.length - 1; i >= 0; i--) {
                if (points >= this.levels[i].pointsRequired) {
                    return this.levels[i];
                }
            }
            return this.levels[0];
        },
        
        checkAchievements: function(userId, actionType) {
            // Lógica básica de logros
            console.log(`Verificando logros para ${actionType}`);
        },
        
        showLevelUpNotification: function(level) {
            if (window.app && window.app.showNotification) {
                window.app.showNotification(`¡Subiste al nivel ${level.level}: ${level.name}!`, 'info');
            }
        },
        
        getRanking: function() {
            return [
                { id: 1, username: 'Usuario1', points: 1250, level: 5 },
                { id: 2, username: 'Usuario2', points: 980, level: 4 },
                { id: 3, username: 'Usuario3', points: 1500, level: 6 },
                { id: 4, username: 'Usuario4', points: 750, level: 4 },
                { id: 5, username: 'Usuario5', points: 2200, level: 7 }
            ];
        }
    };

    // Exponer globalmente
    window.gamification = gamification;
    
    console.log('✅ Sistema de gamificación inicializado');
});