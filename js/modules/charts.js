import { getColorVar } from './utils.js';

export class ChartEngine {
    constructor() {
        this.ctx = null;
    }

    // Interactive Area Chart
    renderAreaChart(canvasId, data, color) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        // Handle High-DPI screens
        this.setupCanvas(canvas);
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const padding = 20;

        ctx.clearRect(0, 0, width, height);

        // Gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, color + '88'); // Hex + opacity
        gradient.addColorStop(1, color + '00');

        const maxVal = Math.max(...data) * 1.2;
        const stepX = (width - padding * 2) / (data.length - 1);

        ctx.beginPath();
        ctx.moveTo(padding, height - padding); // Start bottom-left

        data.forEach((val, i) => {
            const x = padding + i * stepX;
            const y = height - padding - (val / maxVal) * (height - padding * 2);
            ctx.lineTo(x, y);
        });

        // Close path for fill
        ctx.lineTo(width - padding, height - padding);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();

        // Stroke line
        ctx.beginPath();
        data.forEach((val, i) => {
            const x = padding + i * stepX;
            const y = height - padding - (val / maxVal) * (height - padding * 2);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Draw points
        data.forEach((val, i) => {
            const x = padding + i * stepX;
            const y = height - padding - (val / maxVal) * (height - padding * 2);
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
        });
    }

    renderDoughnutChart(canvasId, data, colors) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        this.setupCanvas(canvas);
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(centerX, centerY) - 20;

        ctx.clearRect(0, 0, width, height);

        const total = data.reduce((a, b) => a + b, 0);
        let startAngle = -Math.PI / 2; // Start from top

        data.forEach((val, i) => {
            const sliceAngle = (val / total) * 2 * Math.PI;
            const endAngle = startAngle + sliceAngle;

            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            ctx.closePath();
            ctx.fillStyle = colors[i];
            ctx.fill();

            // Inner circle for Doughnut effect (overdrawing center)
            startAngle = endAngle;
        });

        // Cutout for doughnut effect
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.6, 0, Math.PI * 2);
        ctx.fillStyle = getComputedStyle(canvas.parentElement).backgroundColor || '#1e1b3a';
        ctx.fill();

        // Add Center Text
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${total.toLocaleString()}`, centerX, centerY);
        ctx.font = '10px Inter';
        ctx.fillStyle = '#a0a0a0';
        ctx.fillText('Users', centerX, centerY + 15);
    }

    setupCanvas(canvas) {
        // Fix blurriness on retina screens
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();

        // Set actual size in memory (scaled to account for extra pixel density)
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
    }

    renderRadarChart(canvasId, data, labels, colors) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        this.setupCanvas(canvas);
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(centerX, centerY) - 40;
        const sides = labels.length;
        const angleStep = (Math.PI * 2) / sides;

        ctx.clearRect(0, 0, width, height);

        // Draw Web
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        for (let r = 0.2; r <= 1; r += 0.2) {
            ctx.beginPath();
            for (let i = 0; i < sides; i++) {
                const angle = i * angleStep - Math.PI / 2;
                const x = centerX + Math.cos(angle) * (radius * r);
                const y = centerY + Math.sin(angle) * (radius * r);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.stroke();
        }

        // Draw Data
        data.forEach((dataset, idx) => {
            ctx.beginPath();
            dataset.values.forEach((val, i) => {
                const angle = i * angleStep - Math.PI / 2;
                const r = (val / 100) * radius;
                const x = centerX + Math.cos(angle) * r;
                const y = centerY + Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.closePath();
            ctx.fillStyle = colors[idx] + '44'; // Transparent fill
            ctx.fill();
            ctx.strokeStyle = colors[idx];
            ctx.lineWidth = 2;
            ctx.stroke();
        });

        // Labels
        ctx.fillStyle = '#a0a0a0';
        ctx.font = '10px Inter';
        ctx.textAlign = 'center';
        labels.forEach((label, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const x = centerX + Math.cos(angle) * (radius + 20);
            const y = centerY + Math.sin(angle) * (radius + 20);
            ctx.fillText(label, x, y);
        });
    }

    renderSplineChart(canvasId, data, color) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        this.setupCanvas(canvas);
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const padding = 30;

        ctx.clearRect(0, 0, width, height);

        const maxVal = Math.max(...data) * 1.5;
        const stepX = (width - padding * 2) / (data.length - 1);

        // Control points helper
        const getControlPoints = (x1, y1, x2, y2) => {
            const t = 0.4;
            return {
                cp1x: x1 + (x2 - x1) * t,
                cp1y: y1,
                cp2x: x2 - (x2 - x1) * t,
                cp2y: y2
            };
        };

        const points = data.map((val, i) => ({
            x: padding + i * stepX,
            y: height - padding - (val / maxVal) * (height - padding * 2)
        }));

        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);

        for (let i = 0; i < points.length - 1; i++) {
            const curr = points[i];
            const next = points[i + 1];
            const cp = getControlPoints(curr.x, curr.y, next.x, next.y);
            ctx.bezierCurveTo(cp.cp1x, cp.cp1y, cp.cp2x, cp.cp2y, next.x, next.y);
        }

        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'transparent');

        // Fill
        ctx.lineTo(points[points.length - 1].x, height);
        ctx.lineTo(points[0].x, height);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.globalAlpha = 0.2;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        // Stroke
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 0; i < points.length - 1; i++) {
            const curr = points[i];
            const next = points[i + 1];
            const cp = getControlPoints(curr.x, curr.y, next.x, next.y);
            ctx.bezierCurveTo(cp.cp1x, cp.cp1y, cp.cp2x, cp.cp2y, next.x, next.y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    renderMapVisual(canvasId, connections) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        this.setupCanvas(canvas);
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        // --- OLD DRAWING LOGIC REMOVED FROM HERE ---

        // Draw connections
        connections.forEach(conn => {
            const startX = (conn.from[0] / 100) * width;
            const startY = (conn.from[1] / 100) * height;
            const endX = (conn.to[0] / 100) * width;
            const endY = (conn.to[1] / 100) * height;

            // Quadratic curve
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.quadraticCurveTo(startX + (endX - startX) / 2, startY - 50, endX, endY);
            ctx.strokeStyle = 'rgba(106, 17, 203, 0.5)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Dots
            ctx.beginPath();
            ctx.arc(startX, startY, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#00f2fe';
            ctx.fill();

            ctx.beginPath();
            ctx.arc(endX, endY, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#ff0844';
            ctx.fill();
        });
    }

    renderTargetChart(canvasId, percentage, color) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        this.setupCanvas(canvas);
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(centerX, centerY) - 10;

        ctx.clearRect(0, 0, width, height);

        // Background Circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 10;
        ctx.stroke();

        // Progress Arc
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, -Math.PI / 2, (-Math.PI / 2) + ((percentage / 100) * Math.PI * 2));
        ctx.strokeStyle = color;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Text
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 24px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${Math.round(percentage)}%`, centerX, centerY);
    }
}

export const charts = new ChartEngine();