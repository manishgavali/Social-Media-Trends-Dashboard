// Enhanced Social Media Trends Dashboard
class TrendDashboard {
    constructor() {
        this.trendsData = [];
        this.filteredTrends = [];
        this.currentView = 'grid';
        this.init();
    }

    async init() {
        await this.loadData();
        this.initializeDashboard();
        this.setupEventListeners();
        this.hideLoadingScreen();
    }

    async loadData() {
        try {
            const response = await fetch('data.json');
            const data = await response.json();
            this.trendsData = data.trends;
            this.filteredTrends = [...this.trendsData];
            
            // Update last updated time
            document.getElementById('lastUpdated').textContent = 
                new Date().toLocaleTimeString();
        } catch (error) {
            console.error('Error loading data:', error);
            this.loadFallbackData();
        }
    }

    loadFallbackData() {
        this.trendsData = [
            {
                id: 1,
                title: "#AIRevolution",
                platform: "twitter",
                volume: 15420,
                growth: 45,
                sentiment: "positive",
                category: "technology",
                engagement_rate: 12.5,
                peak_hour: "14:00",
                related_topics: ["Machine Learning", "ChatGPT", "Automation"]
            }
        ];
        this.filteredTrends = [...this.trendsData];
    }

    initializeDashboard() {
        this.displayTrends();
        this.updateMetrics();
        this.createCharts();
        this.generatePredictions();
    }

    setupEventListeners() {
        // Platform filter
        document.getElementById('platformFilter').addEventListener('change', (e) => {
            this.applyFilters();
        });

        // Category filter
        document.getElementById('categoryFilter').addEventListener('change', (e) => {
            this.applyFilters();
        });

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.applyFilters();
        });

        // View controls
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchView(e.target.closest('.view-btn').dataset.view);
            });
        });

        // Time filter
        document.getElementById('timeFilter').addEventListener('change', (e) => {
            this.createCharts();
        });
    }

    applyFilters() {
        const platform = document.getElementById('platformFilter').value;
        const category = document.getElementById('categoryFilter').value;
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();

        this.filteredTrends = this.trendsData.filter(trend => {
            const platformMatch = platform === 'all' || trend.platform === platform;
            const categoryMatch = category === 'all' || trend.category === category;
            const searchMatch = trend.title.toLowerCase().includes(searchTerm) ||
                              trend.related_topics.some(topic => 
                                  topic.toLowerCase().includes(searchTerm));

            return platformMatch && categoryMatch && searchMatch;
        });

        this.displayTrends();
        this.updateMetrics();
        this.createCharts();
    }

    switchView(view) {
        this.currentView = view;
        const container = document.getElementById('trendsContainer');
        const buttons = document.querySelectorAll('.view-btn');
        
        buttons.forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        
        container.className = view === 'list' ? 'trends-container list-view' : 'trends-container';
        this.displayTrends();
    }

    displayTrends() {
        const container = document.getElementById('trendsContainer');
        container.innerHTML = '';

        this.filteredTrends.forEach(trend => {
            const card = this.createTrendCard(trend);
            container.appendChild(card);
        });
    }

    createTrendCard(trend) {
        const card = document.createElement('div');
        card.className = `trend-card ${trend.sentiment}`;
        
        const growthIcon = trend.growth > 0 ? '📈' : '📉';
        const sentimentIcon = trend.sentiment === 'positive' ? '😊' : 
                            trend.sentiment === 'negative' ? '😟' : '😐';

        card.innerHTML = `
            <div class="trend-header">
                <div>
                    <h3 class="trend-title">${trend.title}</h3>
                    <div class="platform-tag">
                        ${trend.platform === 'twitter' ? '🐦 Twitter' : 
                          trend.platform === 'instagram' ? '📷 Instagram' : 
                          '📺 YouTube'}
                    </div>
                </div>
                <div class="sentiment-indicator">${sentimentIcon}</div>
            </div>
            
            <p class="ai-summary">${this.generateAISummary(trend)}</p>
            
            <div class="trend-stats">
                <div class="stat-item">
                    <span class="stat-value">${trend.volume.toLocaleString()}</span>
                    <span class="stat-label">Posts</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">${growthIcon} ${trend.growth}%</span>
                    <span class="stat-label">Growth</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">${trend.engagement_rate}%</span>
                    <span class="stat-label">Engagement</span>
                </div>
            </div>
            
            <div class="trend-meta">
                <span class="meta-item">⏰ Peak: ${trend.peak_hour}</span>
                <span class="meta-item">📁 ${trend.category}</span>
            </div>
            
            <div class="related-topics">
                ${trend.related_topics.map(topic => 
                    `<span class="topic-tag">${topic}</span>`
                ).join('')}
            </div>
        `;

        return card;
    }

    generateAISummary(trend) {
        const summaries = {
            positive: `"${trend.title}" is trending with ${trend.growth}% growth due to positive engagement. Expected to peak around ${trend.peak_hour} with high viral potential.`,
            negative: `"${trend.title}" shows concerning traction with ${trend.engagement_rate}% engagement. Monitor for crisis communication opportunities.`,
            neutral: `"${trend.title}" is gaining steady traction with mixed audience reactions. Worth monitoring for emerging patterns.`
        };
        
        return summaries[trend.sentiment] || `"${trend.title}" is showing significant activity across platforms.`;
    }

    updateMetrics() {
        const activeCount = this.filteredTrends.length;
        const positiveCount = this.filteredTrends.filter(t => t.sentiment === 'positive').length;
        const positivePercent = activeCount > 0 ? Math.round((positiveCount / activeCount) * 100) : 0;
        const avgEngagement = activeCount > 0 ? 
            Math.round(this.filteredTrends.reduce((sum, t) => sum + t.engagement_rate, 0) / activeCount) : 0;
        const topGrowth = activeCount > 0 ? 
            Math.max(...this.filteredTrends.map(t => t.growth)) : 0;

        document.getElementById('activeCount').textContent = activeCount;
        document.getElementById('positiveCount').textContent = positivePercent + '%';
        document.getElementById('engagementRate').textContent = avgEngagement + '%';
        document.getElementById('topGrowth').textContent = topGrowth + '%';
    }

    createCharts() {
        this.createGrowthChart();
        this.createSentimentChart();
    }

    createGrowthChart() {
        const ctx = document.getElementById('growthChart').getContext('2d');
        
        if (this.growthChart) {
            this.growthChart.destroy();
        }

        const labels = this.filteredTrends.map(t => t.title.substring(0, 20) + '...');
        const data = this.filteredTrends.map(t => t.growth);
        const colors = this.filteredTrends.map(t => 
            t.growth > 20 ? '#10b981' : 
            t.growth > 0 ? '#f59e0b' : '#ef4444'
        );

        this.growthChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Growth %',
                    data: data,
                    backgroundColor: colors,
                    borderColor: colors,
                    borderWidth: 1,
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Trend Growth Analysis',
                        color: '#f8fafc',
                        font: { size: 16, weight: '600' }
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#94a3b8' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { 
                            color: '#94a3b8',
                            maxRotation: 45
                        }
                    }
                }
            }
        });
    }

    createSentimentChart() {
        const ctx = document.getElementById('sentimentChart').getContext('2d');
        
        if (this.sentimentChart) {
            this.sentimentChart.destroy();
        }

        const sentimentCount = {
            positive: this.filteredTrends.filter(t => t.sentiment === 'positive').length,
            negative: this.filteredTrends.filter(t => t.sentiment === 'negative').length,
            neutral: this.filteredTrends.filter(t => t.sentiment === 'neutral').length
        };

        this.sentimentChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Positive 👍', 'Negative 👎', 'Neutral 😐'],
                datasets: [{
                    data: [sentimentCount.positive, sentimentCount.negative, sentimentCount.neutral],
                    backgroundColor: ['#10b981', '#ef4444', '#f59e0b'],
                    borderColor: ['#0d9488', '#dc2626', '#d97706'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Sentiment Distribution',
                        color: '#f8fafc',
                        font: { size: 16, weight: '600' }
                    },
                    legend: {
                        position: 'bottom',
                        labels: { color: '#94a3b8', font: { size: 12 } }
                    }
                },
                cutout: '60%'
            }
        });
    }

    generatePredictions() {
        const predictions = [
            {
                text: "#AIRevolution expected to grow 25% in next 24 hours",
                confidence: "92%",
                type: "positive"
            },
            {
                text: "Entertainment trends likely to dominate evening hours",
                confidence: "85%",
                type: "positive"
            },
            {
                text: "Monitor negative sentiment around financial topics",
                confidence: "78%",
                type: "negative"
            }
        ];

        const container = document.getElementById('predictionContent');
        container.innerHTML = predictions.map(pred => `
            <div class="prediction-item ${pred.type}">
                <div class="prediction-text">${pred.text}</div>
                <div class="prediction-confidence">Confidence: ${pred.confidence}</div>
            </div>
        `).join('');
    }

    hideLoadingScreen() {
        setTimeout(() => {
            document.getElementById('loadingScreen').style.display = 'none';
            document.querySelector('.dashboard-container').style.display = 'block';
        }, 1500);
    }
}

// Initialize the dashboard when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TrendDashboard();
});

// Add some interactive effects
document.addEventListener('mousemove', (e) => {
    const cards = document.querySelectorAll('.trend-card, .metric-card');
    cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
});