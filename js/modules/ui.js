import { formatCurrency } from './utils.js';

export class UIManager {
    constructor() {
        this.container = document.querySelector('.main-content');
    }

    initDashboard() {
        // Create Chart Canvases if they don't exist (Replacing V1 CSS charts)
        const revContainer = document.getElementById('revenueChart');
        if (revContainer && !revContainer.querySelector('canvas')) {
            revContainer.innerHTML = '<canvas id="revenueCanvas" style="width: 100%; height: 100%;"></canvas>';
            revContainer.className = ''; // Remove flex centering
        }

        const distContainer = document.getElementById('userDistChart');
        if (distContainer && !distContainer.querySelector('canvas')) {
            distContainer.innerHTML = '<canvas id="distCanvas" style="width: 100%; height: 100%;"></canvas>';
            distContainer.className = '';
        }
    }

    updateKPIs(kpis) {
        // Efficient DOM update: Only touch textContent or create if missing
        kpis.forEach(kpi => {
            let card = document.getElementById(`kpi-${kpi.id}`);
            if (!card) {
                // If it doesn't exist, Create it (Initial Load)
                // Note: In a real app we might want to order these specifically
                // For now, appending to start of main content
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = `
                    <div class="card kpi-card dynamic-kpi" id="kpi-${kpi.id}">
                         <div class="kpi-title">${kpi.label}</div>
                         <div class="kpi-value" style="color: ${kpi.color}">${this.formatValue(kpi)}</div>
                         <div class="kpi-trend ${kpi.trend.includes('+') ? 'trend-up' : 'trend-down'}">
                            <i class='bx ${kpi.trend.includes('+') ? 'bx-trending-up' : 'bx-trending-down'}'></i>
                            ${kpi.trend} from last month
                        </div>
                    </div>
                `;
                const newCard = tempDiv.firstElementChild;

                // Insert before first card
                const firstCard = this.container.firstElementChild;
                if (firstCard) this.container.insertBefore(newCard, firstCard);
                else this.container.appendChild(newCard);

                card = newCard;
            } else {
                // Update
                const valueEl = card.querySelector('.kpi-value');
                const newVal = this.formatValue(kpi);
                if (valueEl.textContent !== newVal) {
                    valueEl.textContent = newVal;
                    // Flash effect
                    valueEl.style.textShadow = `0 0 10px ${kpi.color}`;
                    setTimeout(() => valueEl.style.textShadow = 'none', 300);
                }
            }
        });
    }

    formatValue(kpi) {
        if (kpi.prefix === '$') return formatCurrency(kpi.value);

        const prefix = kpi.prefix || '';
        const suffix = kpi.suffix || '';
        const val = parseFloat(kpi.value).toLocaleString();

        return `${prefix}${val}${suffix}`;
    }

    showToast(message, type = 'info') {
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<i class='bx ${type === 'success' ? 'bx-check-circle' : 'bx-error-circle'}'></i> ${message}`;

        toastContainer.appendChild(toast);

        // Animate in
        requestAnimationFrame(() => toast.classList.add('toast-enter'));

        // Remove
        setTimeout(() => {
            toast.classList.remove('toast-enter');
            toast.classList.add('toast-exit');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

export const ui = new UIManager();
