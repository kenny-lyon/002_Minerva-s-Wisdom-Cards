document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const timePeriodSelect = document.getElementById('time-period');
    const deckFilterSelect = document.getElementById('deck-filter');
    const learningProgressChart = document.getElementById('learning-progress-chart');
    const difficultyChart = document.getElementById('difficulty-chart');
    const studyTimeChart = document.getElementById('study-time-chart');
    const retentionCurveChart = document.getElementById('retention-curve-chart');
    const timeDistributionChart = document.getElementById('time-distribution-chart');
    const difficultyAreasChart = document.getElementById('difficulty-areas-chart');
    const temporalProgressChart = document.getElementById('temporal-progress-chart');
    const performanceTable = document.querySelector('.performance-table tbody');
    const difficultyTagsContainer = document.getElementById('difficulty-tags-container');
    const cardsTable = document.querySelector('.cards-table tbody');
    const sessionsTable = document.querySelector('.sessions-table tbody');
    const recommendationsContainer = document.getElementById('recommendations-container');
    const exportAnalyticsBtn = document.getElementById('export-analytics');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const cardsSearch = document.getElementById('cards-search');
    const cardsDifficultyFilter = document.getElementById('cards-difficulty-filter');
    
    // Configuración de gráficos
    let charts = {
        learningProgress: null,
        difficulty: null,
        studyTime: null,
        retentionCurve: null,
        timeDistribution: null,
        difficultyAreas: null,
        temporalProgress: null
    };
    
    // Datos de la aplicación
    let appData = {
        cards: [],
        sessions: [],
        decks: [],
        filteredCards: [],
        difficultyTags: []
    };
    
    // Inicializar analytics
    function initAnalytics() {
        // Cargar mazos para el filtro
        loadDeckOptions();
        
        // Cargar datos iniciales
        loadAnalyticsData();
        
        // Configurar eventos de filtros (solo si los elementos existen)
        if (timePeriodSelect) timePeriodSelect.addEventListener('change', loadAnalyticsData);
        if (deckFilterSelect) deckFilterSelect.addEventListener('change', loadAnalyticsData);
        if (exportAnalyticsBtn) exportAnalyticsBtn.addEventListener('click', exportAnalyticsData);
        if (cardsSearch) cardsSearch.addEventListener('input', filterCards);
        if (cardsDifficultyFilter) cardsDifficultyFilter.addEventListener('change', filterCards);
        
        // Configurar eventos de pestañas
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tabName = button.getAttribute('data-tab');
                
                // Actualizar botones activos
                tabButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                // Mostrar contenido de pestaña
                tabContents.forEach(content => {
                    content.classList.remove('active');
                });
                document.getElementById(`${tabName}-tab`).classList.add('active');
                
                // Cargar datos específicos de la pestaña
                if (tabName === 'cards') {
                    loadCardsData();
                } else if (tabName === 'sessions') {
                    loadSessionsData();
                } else if (tabName === 'recommendations') {
                    loadRecommendations();
                }
            });
        });
    }
    
    // Cargar opciones de mazos para el filtro
    function loadDeckOptions() {
        // Simulación - En producción, esto cargaría desde el servidor
        const decks = [
            { id: 1, title: 'Mazo de Ejemplo 1' },
            { id: 2, title: 'Mazo de Ejemplo 2' },
            { id: 3, title: 'Mazo de Ejemplo 3' }
        ];
        
        // Guardar en datos de la aplicación
        appData.decks = decks;
        
        // Añadir opciones al select
        decks.forEach(deck => {
            const option = document.createElement('option');
            option.value = deck.id;
            option.textContent = deck.title;
            deckFilterSelect.appendChild(option);
        });
    }
    
    // Cargar datos de analytics
    function loadAnalyticsData() {
        if (!timePeriodSelect || !deckFilterSelect) {
            console.log('Analytics: Elementos no encontrados, funcionando en modo simplificado');
            return;
        }
        
        const timePeriod = timePeriodSelect.value;
        const deckId = deckFilterSelect.value;
        
        // Simulación - En producción, esto cargaría desde el servidor
        const data = generateMockData(timePeriod, deckId);
        
        // Guardar datos en la aplicación
        appData.cards = data.cards;
        appData.sessions = data.sessions;
        appData.difficultyTags = data.difficultyTags;
        
        // Actualizar estadísticas generales
        updateGeneralStats(data.generalStats);
        
        // Actualizar gráficos
        updateCharts(data);
        
        // Actualizar tabla de rendimiento
        updatePerformanceTable(data.deckPerformance);
        
        // Actualizar etiquetas de dificultad
        updateDifficultyTags(data.difficultyTags);
    }
    
    // Generar datos de ejemplo
    function generateMockData(timePeriod, deckId) {
        // Determinar número de días según el período
        let days;
        switch(timePeriod) {
            case 'week': days = 7; break;
            case 'month': days = 30; break;
            case 'year': days = 365; break;
            default: days = 7;
        }
        
        // Generar fechas
        const dates = [];
        const today = new Date();
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            dates.push(date.toISOString().split('T')[0]);
        }
        
        // Generar datos de progreso de aprendizaje
        const learningProgress = dates.map(date => {
            return {
                date,
                newCards: Math.floor(Math.random() * 10),
                reviewedCards: Math.floor(Math.random() * 20),
                retentionRate: 70 + Math.floor(Math.random() * 30)
            };
        });
        
        // Generar datos de dificultad
        const difficultyData = {
            labels: ['Muy Difícil', 'Difícil', 'Medio', 'Fácil', 'Muy Fácil'],
            data: [10, 15, 30, 25, 20]
        };
        
        // Generar datos de tiempo de estudio
        const studyTimeData = dates.map(date => {
            return {
                date,
                minutes: Math.floor(Math.random() * 60)
            };
        });
        
        // Generar datos de curva de retención
        const retentionIntervals = [1, 2, 3, 7, 14, 30, 90, 180];
        const retentionData = retentionIntervals.map(interval => {
            return {
                interval,
                rate: Math.max(60, 100 - (interval * 0.2) - Math.floor(Math.random() * 10))
            };
        });
        
        // Generar datos de distribución de tiempo
        const timeDistribution = [
            { hour: '06:00 - 09:00', minutes: Math.floor(Math.random() * 120) },
            { hour: '09:00 - 12:00', minutes: Math.floor(Math.random() * 120) },
            { hour: '12:00 - 15:00', minutes: Math.floor(Math.random() * 120) },
            { hour: '15:00 - 18:00', minutes: Math.floor(Math.random() * 120) },
            { hour: '18:00 - 21:00', minutes: Math.floor(Math.random() * 120) },
            { hour: '21:00 - 00:00', minutes: Math.floor(Math.random() * 120) }
        ];
        
        // Generar datos de áreas de dificultad
        const difficultyAreas = [
            { tag: 'Matemáticas', count: Math.floor(Math.random() * 50), difficulty: 'hard' },
            { tag: 'Historia', count: Math.floor(Math.random() * 50), difficulty: 'medium' },
            { tag: 'Ciencias', count: Math.floor(Math.random() * 50), difficulty: 'medium' },
            { tag: 'Idiomas', count: Math.floor(Math.random() * 50), difficulty: 'easy' },
            { tag: 'Programación', count: Math.floor(Math.random() * 50), difficulty: 'very-hard' },
            { tag: 'Arte', count: Math.floor(Math.random() * 50), difficulty: 'very-easy' }
        ];
        
        // Generar datos de progreso temporal
        const temporalProgress = dates.map(date => {
            return {
                date,
                mastered: Math.floor(Math.random() * 5),
                learning: Math.floor(Math.random() * 10),
                new: Math.floor(Math.random() * 3)
            };
        });
        
        // Generar estadísticas generales
        const generalStats = {
            cardsStudied: learningProgress.reduce((sum, day) => sum + day.reviewedCards, 0),
            studyTime: studyTimeData.reduce((sum, day) => sum + day.minutes, 0),
            streak: Math.floor(Math.random() * 30),
            retentionRate: Math.floor(75 + Math.random() * 25)
        };
        
        // Generar datos de rendimiento por mazo
        const deckPerformance = [
            {
                id: 1,
                title: 'Mazo de Ejemplo 1',
                cards: 30,
                accuracy: 85,
                avgTime: 25,
                lastSession: '2023-05-15'
            },
            {
                id: 2,
                title: 'Mazo de Ejemplo 2',
                cards: 45,
                accuracy: 92,
                avgTime: 18,
                lastSession: '2023-05-18'
            },
            {
                id: 3,
                title: 'Mazo de Ejemplo 3',
                cards: 20,
                accuracy: 78,
                avgTime: 30,
                lastSession: '2023-05-10'
            }
        ];
        
        // Generar datos de tarjetas
        const cards = [];
        const difficulties = ['very-hard', 'hard', 'medium', 'easy', 'very-easy'];
        const deckIds = [1, 2, 3];
        
        for (let i = 1; i <= 50; i++) {
            const deckId = deckIds[Math.floor(Math.random() * deckIds.length)];
            const difficulty = difficulties[Math.floor(Math.random() * difficulties.length)];
            const lastReview = new Date(today);
            lastReview.setDate(today.getDate() - Math.floor(Math.random() * 30));
            const nextReview = new Date(today);
            nextReview.setDate(today.getDate() + Math.floor(Math.random() * 30));
            
            cards.push({
                id: i,
                front: `Pregunta de ejemplo ${i}`,
                back: `Respuesta de ejemplo ${i}`,
                deckId,
                difficulty,
                reviews: Math.floor(Math.random() * 20),
                lastReview: lastReview.toISOString().split('T')[0],
                nextReview: nextReview.toISOString().split('T')[0]
            });
        }
        
        // Generar datos de sesiones
        const sessions = [];
        for (let i = 0; i < 10; i++) {
            const sessionDate = new Date(today);
            sessionDate.setDate(today.getDate() - Math.floor(Math.random() * 30));
            const deckId = deckIds[Math.floor(Math.random() * deckIds.length)];
            
            sessions.push({
                id: i + 1,
                date: sessionDate.toISOString().split('T')[0],
                deckId,
                cards: Math.floor(Math.random() * 30) + 5,
                time: Math.floor(Math.random() * 30) + 5,
                accuracy: Math.floor(Math.random() * 30) + 70
            });
        }
        
        // Filtrar por mazo si es necesario
        if (deckId !== 'all') {
            const filteredDeckId = parseInt(deckId);
            return {
                dates,
                learningProgress,
                difficultyData,
                studyTimeData,
                retentionData,
                timeDistribution,
                difficultyAreas: difficultyAreas.filter(() => Math.random() > 0.5),
                temporalProgress,
                generalStats,
                deckPerformance: deckPerformance.filter(deck => deck.id === filteredDeckId),
                cards: cards.filter(card => card.deckId === filteredDeckId),
                sessions: sessions.filter(session => session.deckId === filteredDeckId),
                difficultyTags: difficultyAreas.filter(() => Math.random() > 0.5)
            };
        }
        
        return {
            dates,
            learningProgress,
            difficultyData,
            studyTimeData,
            retentionData,
            timeDistribution,
            difficultyAreas,
            temporalProgress,
            generalStats,
            deckPerformance,
            cards,
            sessions,
            difficultyTags: difficultyAreas
        };
    }
    
    // Actualizar estadísticas generales
    function updateGeneralStats(stats) {
        const statValues = document.querySelectorAll('.stat-value');
        statValues[0].textContent = stats.cardsStudied;
        statValues[1].textContent = `${Math.floor(stats.studyTime / 60)}h ${stats.studyTime % 60}m`;
        statValues[2].textContent = stats.streak;
        statValues[3].textContent = `${stats.retentionRate}%`;
    }
    
    // Actualizar gráficos
    function updateCharts(data) {
        // Gráfico de progreso de aprendizaje
        if (charts.learningProgress) {
            charts.learningProgress.destroy();
        }
        
        charts.learningProgress = new Chart(learningProgressChart, {
            type: 'line',
            data: {
                labels: data.dates,
                datasets: [
                    {
                        label: 'Tarjetas Nuevas',
                        data: data.learningProgress.map(day => day.newCards),
                        backgroundColor: 'rgba(75, 192, 192, 0.2)',
                        borderColor: 'rgba(75, 192, 192, 1)',
                        borderWidth: 2,
                        tension: 0.3
                    },
                    {
                        label: 'Tarjetas Repasadas',
                        data: data.learningProgress.map(day => day.reviewedCards),
                        backgroundColor: 'rgba(153, 102, 255, 0.2)',
                        borderColor: 'rgba(153, 102, 255, 1)',
                        borderWidth: 2,
                        tension: 0.3
                    },
                    {
                        label: 'Tasa de Retención (%)',
                        data: data.learningProgress.map(day => day.retentionRate),
                        backgroundColor: 'rgba(255, 159, 64, 0.2)',
                        borderColor: 'rgba(255, 159, 64, 1)',
                        borderWidth: 2,
                        tension: 0.3,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Número de Tarjetas'
                        }
                    },
                    y1: {
                        beginAtZero: true,
                        position: 'right',
                        max: 100,
                        title: {
                            display: true,
                            text: 'Tasa de Retención (%)'
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    }
                }
            }
        });
        
        // Gráfico de distribución de dificultad
        if (charts.difficulty) {
            charts.difficulty.destroy();
        }
        
        charts.difficulty = new Chart(difficultyChart, {
            type: 'doughnut',
            data: {
                labels: data.difficultyData.labels,
                datasets: [{
                    data: data.difficultyData.data,
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.7)',
                        'rgba(255, 159, 64, 0.7)',
                        'rgba(255, 205, 86, 0.7)',
                        'rgba(75, 192, 192, 0.7)',
                        'rgba(54, 162, 235, 0.7)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'right'
                    },
                    title: {
                        display: true,
                        text: 'Distribución de Dificultad'
                    }
                }
            }
        });
        
        // Gráfico de tiempo de estudio
        if (charts.studyTime) {
            charts.studyTime.destroy();
        }
        
        charts.studyTime = new Chart(studyTimeChart, {
            type: 'bar',
            data: {
                labels: data.dates,
                datasets: [{
                    label: 'Minutos de Estudio',
                    data: data.studyTimeData.map(day => day.minutes),
                    backgroundColor: 'rgba(54, 162, 235, 0.7)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Tiempo de Estudio por Día'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Minutos'
                        }
                    }
                }
            }
        });
        
        // Gráfico de curva de retención
        if (charts.retentionCurve) {
            charts.retentionCurve.destroy();
        }
        
        charts.retentionCurve = new Chart(retentionCurveChart, {
            type: 'line',
            data: {
                labels: data.retentionData.map(item => `${item.interval} días`),
                datasets: [{
                    label: 'Tasa de Retención (%)',
                    data: data.retentionData.map(item => item.rate),
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 2,
                    tension: 0.3,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Curva de Retención'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Retención: ${context.parsed.y}%`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Tasa de Retención (%)'
                        }
                    }
                }
            }
        });
        
        // Gráfico de distribución de tiempo
        if (charts.timeDistribution) {
            charts.timeDistribution.destroy();
        }
        
        charts.timeDistribution = new Chart(timeDistributionChart, {
            type: 'bar',
            data: {
                labels: data.timeDistribution.map(item => item.hour),
                datasets: [{
                    label: 'Minutos de Estudio',
                    data: data.timeDistribution.map(item => item.minutes),
                    backgroundColor: 'rgba(153, 102, 255, 0.7)',
                    borderColor: 'rgba(153, 102, 255, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Distribución de Tiempo de Estudio'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Minutos'
                        }
                    }
                }
            }
        });
        
        // Gráfico de áreas de dificultad
        if (charts.difficultyAreas) {
            charts.difficultyAreas.destroy();
        }
        
        const difficultyColors = {
            'very-hard': 'rgba(255, 99, 132, 0.7)',
            'hard': 'rgba(255, 159, 64, 0.7)',
            'medium': 'rgba(255, 205, 86, 0.7)',
            'easy': 'rgba(75, 192, 192, 0.7)',
            'very-easy': 'rgba(54, 162, 235, 0.7)'
        };
        
        charts.difficultyAreas = new Chart(difficultyAreasChart, {
            type: 'polarArea',
            data: {
                labels: data.difficultyAreas.map(item => item.tag),
                datasets: [{
                    data: data.difficultyAreas.map(item => item.count),
                    backgroundColor: data.difficultyAreas.map(item => difficultyColors[item.difficulty]),
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Áreas de Dificultad'
                    }
                }
            }
        });
        
        // Gráfico de progreso temporal
        if (charts.temporalProgress) {
            charts.temporalProgress.destroy();
        }
        
        charts.temporalProgress = new Chart(temporalProgressChart, {
            type: 'bar',
            data: {
                labels: data.dates,
                datasets: [
                    {
                        label: 'Tarjetas Dominadas',
                        data: data.temporalProgress.map(day => day.mastered),
                        backgroundColor: 'rgba(75, 192, 192, 0.7)',
                        borderColor: 'rgba(75, 192, 192, 1)',
                        borderWidth: 1
                    },
                    {
                        label: 'Tarjetas en Aprendizaje',
                        data: data.temporalProgress.map(day => day.learning),
                        backgroundColor: 'rgba(255, 205, 86, 0.7)',
                        borderColor: 'rgba(255, 205, 86, 1)',
                        borderWidth: 1
                    },
                    {
                        label: 'Tarjetas Nuevas',
                        data: data.temporalProgress.map(day => day.new),
                        backgroundColor: 'rgba(54, 162, 235, 0.7)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Progreso Temporal'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    x: {
                        stacked: true
                    },
                    y: {
                        stacked: true,
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Número de Tarjetas'
                        }
                    }
                }
            }
        });
    }
    
    // Actualizar tabla de rendimiento
    function updatePerformanceTable(deckData) {
        // Limpiar tabla
        performanceTable.innerHTML = '';
        
        if (deckData.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="5" class="empty-state">No hay datos disponibles</td>';
            performanceTable.appendChild(row);
            return;
        }
        
        // Añadir filas
        deckData.forEach(deck => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${deck.title}</td>
                <td>${deck.cards}</td>
                <td>${deck.accuracy}%</td>
                <td>${deck.avgTime}s</td>
                <td>${formatDate(deck.lastSession)}</td>
            `;
            performanceTable.appendChild(row);
        });
    }
    
    // Actualizar etiquetas de dificultad
    function updateDifficultyTags(tags) {
        // Limpiar contenedor
        difficultyTagsContainer.innerHTML = '';
        
        // Añadir etiquetas
        tags.forEach(tag => {
            const tagElement = document.createElement('div');
            tagElement.className = `difficulty-tag ${tag.difficulty}`;
            tagElement.innerHTML = `
                <span class="tag-name">${tag.tag}</span>
                <span class="tag-count">${tag.count}</span>
            `;
            difficultyTagsContainer.appendChild(tagElement);
        });
    }
    
    // Cargar datos de tarjetas
    function loadCardsData() {
        // Filtrar tarjetas
        filterCards();
    }
    
    // Filtrar tarjetas
    function filterCards() {
        const searchTerm = cardsSearch.value.toLowerCase();
        const difficultyFilter = cardsDifficultyFilter.value;
        
        // Filtrar tarjetas
        appData.filteredCards = appData.cards.filter(card => {
            const matchesSearch = card.front.toLowerCase().includes(searchTerm) || 
                                card.back.toLowerCase().includes(searchTerm);
            const matchesDifficulty = difficultyFilter === 'all' || card.difficulty === difficultyFilter;
            
            return matchesSearch && matchesDifficulty;
        });
        
        // Actualizar tabla
        updateCardsTable();
    }
    
    // Actualizar tabla de tarjetas
    function updateCardsTable() {
        // Limpiar tabla
        cardsTable.innerHTML = '';
        
        if (appData.filteredCards.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="6" class="empty-state">No hay tarjetas que coincidan con los filtros</td>';
            cardsTable.appendChild(row);
            return;
        }
        
        // Añadir filas
        appData.filteredCards.forEach(card => {
            const deck = appData.decks.find(d => d.id === card.deckId);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${card.front}</td>
                <td>${deck ? deck.title : 'Desconocido'}</td>
                <td><span class="difficulty-badge ${card.difficulty}">${getDifficultyLabel(card.difficulty)}</span></td>
                <td>${card.reviews}</td>
                <td>${formatDate(card.lastReview)}</td>
                <td>${formatDate(card.nextReview)}</td>
            `;
            cardsTable.appendChild(row);
        });
    }
    
    // Cargar datos de sesiones
    function loadSessionsData() {
        // Limpiar tabla
        sessionsTable.innerHTML = '';
        
        if (appData.sessions.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="6" class="empty-state">No hay sesiones disponibles</td>';
            sessionsTable.appendChild(row);
            return;
        }
        
        // Añadir filas
        appData.sessions.forEach(session => {
            const deck = appData.decks.find(d => d.id === session.deckId);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${formatDate(session.date)}</td>
                <td>${deck ? deck.title : 'Desconocido'}</td>
                <td>${session.cards}</td>
                <td>${session.time} min</td>
                <td>${session.accuracy}%</td>
                <td>
                    <button class="btn small-btn" onclick="showSessionDetails(${session.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            `;
            sessionsTable.appendChild(row);
        });
    }
    
    // Cargar recomendaciones
    function loadRecommendations() {
        // Limpiar contenedor
        recommendationsContainer.innerHTML = '';
        
        // Generar recomendaciones de ejemplo
        const recommendations = [
            {
                title: 'Mejora tu retención',
                description: 'Tus tarjetas de matemáticas tienen una tasa de retención baja. Recomendamos revisar más frecuentemente este tema.',
                action: 'Estudiar Matemáticas'
            },
            {
                title: 'Optimiza tu tiempo',
                description: 'Estudias mejor por la tarde. Programa tus sesiones entre las 15:00 y 18:00 para mayor eficiencia.',
                action: 'Programar Sesión'
            },
            {
                title: 'Tarjetas difíciles',
                description: 'Tienes 12 tarjetas marcadas como "Muy Difícil". Considera revisarlas con más frecuencia.',
                action: 'Revisar Tarjetas Difíciles'
            },
            {
                title: 'Mantén tu racha',
                description: 'Estás a punto de alcanzar una racha de 30 días. ¡No la pierdas!',
                action: 'Estudiar Ahora'
            }
        ];
        
        // Añadir recomendaciones
        recommendations.forEach(rec => {
            const recElement = document.createElement('div');
            recElement.className = 'recommendation-card';
            recElement.innerHTML = `
                <h4>${rec.title}</h4>
                <p>${rec.description}</p>
                <div class="recommendation-actions">
                    <button class="btn primary-btn">${rec.action}</button>
                </div>
            `;
            recommendationsContainer.appendChild(recElement);
        });
    }
    
    // Exportar datos de analytics
    function exportAnalyticsData() {
        // Simulación de exportación
        alert('Los datos de analytics han sido exportados.');
        
        // En una implementación real, esto generaría un archivo CSV o JSON
        // con los datos de analytics y lo descargaría
    }
    
    // Obtener etiqueta de dificultad
    function getDifficultyLabel(difficulty) {
        switch(difficulty) {
            case 'very-hard': return 'Muy Difícil';
            case 'hard': return 'Difícil';
            case 'medium': return 'Medio';
            case 'easy': return 'Fácil';
            case 'very-easy': return 'Muy Fácil';
            default: return 'Desconocido';
        }
    }
    
    // Formatear fecha
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString();
    }
    
    // Función para mostrar detalles de sesión (se llamaría desde el HTML)
    window.showSessionDetails = function(sessionId) {
        // Simulación - En producción, esto cargaría los detalles desde el servidor
        alert(`Mostrando detalles de la sesión ${sessionId}`);
    };
    
    // Inicializar analytics
    initAnalytics();
});