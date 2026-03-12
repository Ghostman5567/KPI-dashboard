import { sineFluctuation, randomInt } from './utils.js';

class Store {
    constructor() {
        this.subscribers = [];
        this.time = 0; // For sine wave simulation
        this.state = this.loadState();

        if (!this.state) {
            this.initializeDefaultState();
        }

        // Auto-save on change (debounced in real app, but direct here for simplicity)
        // Start simulation loop
        this.startSimulation();
    }

    initializeDefaultState() {
        this.state = {
            kpis: [
                { id: "total-revenue", label: "Total Revenue", value: 1475526, prefix: "$", trend: "+12%", color: "#4facfe", baseValue: 1475000 },
                { id: "active-users", label: "Active Users", value: 1280260, prefix: "", trend: "+5%", color: "#00f2fe", baseValue: 1280000 },
                { id: "new-signups", label: "New Signups", value: 450, prefix: "+", trend: "+22%", color: "#ff0844", baseValue: 400 },
                { id: "avg-session", label: "Avg. Session", value: 12.5, suffix: "m", trend: "-2%", color: "#f9d423", baseValue: 12 }
            ],
            charts: {
                revenue_trend: [1200, 1350, 1250, 1420, 1600, 1550, 1700, 1800, 1900, 2100],
                user_distribution: [30, 20, 15, 35],
                radar_data: {
                    labels: ['Tech', 'Marketing', 'Sales', 'Dev', 'Support'],
                    datasets: [
                        { values: [80, 50, 30, 40, 90] },
                        { values: [20, 90, 60, 50, 40] }
                    ]
                },
                spline_data: [10, 40, 30, 70, 50, 90, 60, 80, 100, 75, 40, 60],
                map_connections: [
                    { from: [20, 40], to: [50, 30] }, // USA -> Europe
                    { from: [50, 30], to: [80, 60] }, // Europe -> Asia
                    { from: [20, 40], to: [20, 80] }  // USA -> South America
                ],
                target_progress: 75
            },
            notifications: []
        };
        this.saveState();
    }

    loadState() {
        const stored = localStorage.getItem('say_kpi_v3');
        return stored ? JSON.parse(stored) : null;
    }

    saveState() {
        localStorage.setItem('say_kpi_v3', JSON.stringify(this.state));
    }

    subscribe(callback) {
        this.subscribers.push(callback);
    }

    notify() {
        this.subscribers.forEach(cb => cb(this.state));
    }

    startSimulation() {
        setInterval(() => {
            this.time += 0.1;

            // Simulate KPI changes
            this.state.kpis.forEach(kpi => {
                // Keep session time relatively stable
                if (kpi.id === 'avg-session') {
                    kpi.value = (kpi.baseValue + Math.sin(this.time) * 0.5).toFixed(1);
                } else {
                    kpi.value = sineFluctuation(kpi.baseValue, this.time);
                }
            });

            // Simulate Chart Data updates (shift and push)
            if (this.time % 2 < 0.15) { // Roughly every few seconds
                const lastVal = this.state.charts.revenue_trend[this.state.charts.revenue_trend.length - 1];
                const nextVal = Math.max(1000, sineFluctuation(lastVal, this.time, 0.2));
                this.state.charts.revenue_trend.shift();
                this.state.charts.revenue_trend.push(nextVal);
            }

            // Save and Notify
            this.saveState();
            this.notify();

        }, 1000); // Update every second for smoother sine animation
    }
}

export const store = new Store();
