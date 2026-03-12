import { store } from './modules/store.js';
import { ui } from './modules/ui.js';
import { charts } from './modules/charts.js';
import { getColorVar } from './modules/utils.js';

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    console.log('SAY-KPI Dashboard V2 Initializing...');

    // Setup UI components
    ui.initDashboard();

    // Initial Render
    handleStateUpdate(store.state);

    // Subscribe to state changes
    store.subscribe(handleStateUpdate);

    // Setup Global Event Listeners
    setupEventListeners();

    // Setup Global Event Listeners
    setupEventListeners();

    // Theme Switcher Logic
    setupThemeSwitcher();

    // Check specific page logic
    if (window.location.href.includes('reports.html')) {
        setupReportsPage();
    }

    // Check for landing page parallax effect
    const heroBg = document.querySelector('.hero-bg');
    if (heroBg) {
        console.log("Hero background found, initializing parallax...");
        setupParallaxEffect(heroBg);
    } else {
        console.warn("Hero background NOT found");
    }
});

function setupParallaxEffect(element) {
    document.addEventListener('mousemove', (e) => {
        // Calculate percentage position
        const xPos = (e.clientX / window.innerWidth) - 0.5;
        const yPos = (e.clientY / window.innerHeight) - 0.5;

        // Apply transform with a slight delay/easing for smoothness
        // Moving the background in the OPPOSITE direction of the mouse for depth
        const xOffset = xPos * 20; // Max 20px movement
        const yOffset = yPos * 20;

        element.style.transform = `translate(${xOffset}px, ${yOffset}px) scale(1.1)`;
    });
}


function handleStateUpdate(state) {
    // 1. Update KPIs (Global)
    ui.updateKPIs(state.kpis);

    // 2. Update Charts (If elements exist - Dashboard)
    const revenueColor = getColorVar('--primary') || '#6a11cb';
    const distColors = [
        getColorVar('--primary') || '#6a11cb',
        getColorVar('--secondary') || '#2575fc',
        getColorVar('--accent') || '#00f2fe',
        '#f9d423'
    ];

    if (document.getElementById('revenueCanvas')) {
        charts.renderAreaChart('revenueCanvas', state.charts.revenue_trend, revenueColor);
    }
    if (document.getElementById('distCanvas')) {
        charts.renderDoughnutChart('distCanvas', state.charts.user_distribution, distColors);
    }

    // 3. Analytics Page Charts
    if (window.location.href.includes('analytics.html')) {
        try {
            if (document.getElementById('mapCanvas') && state.charts.map_connections) {
                charts.renderMapVisual('mapCanvas', state.charts.map_connections);
            }

            if (document.getElementById('radarCanvas') && state.charts.radar_data) {
                const radarColors = ['#00f2fe', '#6a11cb'];
                charts.renderRadarChart('radarCanvas', state.charts.radar_data.datasets, state.charts.radar_data.labels, radarColors);
            }

            if (document.getElementById('targetCanvas') && state.charts.target_progress) {
                const targetColor = getColorVar('--primary') || '#6a11cb';
                charts.renderTargetChart('targetCanvas', state.charts.target_progress, targetColor);
            }

            if (document.getElementById('splineCanvas') && state.charts.spline_data) {
                const splineColor = '#ff0844';
                charts.renderSplineChart('splineCanvas', state.charts.spline_data, splineColor);
            }
        } catch (e) {
            console.error("Error Rendering Analytics Charts:", e);
        }
    }

    // 4. Alerts (None by default)
    // Removed simulated error to improve user experience
}

function setupEventListeners() {
    // Search Bar
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            // Filter functionality depends on page
            if (window.location.href.includes('reports.html')) {
                filterTable(term);
            } else {
                // On dashboard, maybe dim non-matching KPIs?
                const cards = document.querySelectorAll('.kpi-card');
                cards.forEach(card => {
                    const text = card.textContent.toLowerCase();
                    card.style.opacity = text.includes(term) ? '1' : '0.3';
                });
            }
        });
    }

    // User Data Form
    const userForm = document.getElementById('userDataForm');
    if (userForm) {
        userForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = userForm.querySelector('.btn-submit');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Saving...';
            submitBtn.disabled = true;

            const formData = new FormData(userForm);
            const data = Object.fromEntries(formData.entries());

            try {
                const response = await fetch('http://localhost:3000/api/users', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                if (response.ok) {
                    ui.showToast('User data saved successfully!', 'success');
                    userForm.reset();
                } else {
                    throw new Error('Failed to save data');
                }
            } catch (error) {
                console.error('Error:', error);
                ui.showToast('Error saving data. Please try again.', 'error');
            } finally {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }
}

// Reports Page Specific Logic
function setupReportsPage() {
    const tableHeaders = document.querySelectorAll('.report-table th');
    const tableBody = document.querySelector('.report-table tbody');
    const downloadBtn = document.getElementById('downloadPdfBtn');

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            const element = document.querySelector('.report-table');
            const opt = {
                margin: 1,
                filename: 'report.pdf',
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2 },
                jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
            };

            // Temporary style for better PDF output
            const originalColor = element.style.color;
            element.style.color = '#000'; // Make text black for PDF

            html2pdf().set(opt).from(element).save().then(() => {
                element.style.color = originalColor; // Restore
                ui.showToast('Report downloaded successfully!', 'success');
            }).catch(err => {
                console.error(err);
                ui.showToast('Error downloading PDF', 'error');
                element.style.color = originalColor;
            });
        });
    }

    if (!tableHeaders.length || !tableBody) return;

    // Make Sortable
    tableHeaders.forEach((th, index) => {
        th.style.cursor = 'pointer';
        th.addEventListener('click', () => {
            // Simple string/number sort for this demo
            const rows = Array.from(tableBody.querySelectorAll('tr'));
            const isAsc = th.getAttribute('data-order') === 'asc';

            rows.sort((a, b) => {
                const aText = a.children[index].textContent.trim();
                const bText = b.children[index].textContent.trim();

                // Check if currency/number
                const aNum = parseFloat(aText.replace(/[^0-9.-]+/g, ""));
                const bNum = parseFloat(bText.replace(/[^0-9.-]+/g, ""));

                if (!isNaN(aNum) && !isNaN(bNum)) {
                    return isAsc ? aNum - bNum : bNum - aNum;
                }
                return isAsc ? aText.localeCompare(bText) : bText.localeCompare(aText);
            });

            // Toggle order
            th.setAttribute('data-order', isAsc ? 'desc' : 'asc');

            // Re-append
            rows.forEach(row => tableBody.appendChild(row));

            ui.showToast(`Sorted by ${th.textContent}`);
        });
    });
}

function filterTable(term) {
    const rows = document.querySelectorAll('.report-table tbody tr');
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
    });
}

function setupThemeSwitcher() {
    const toggleBtn = document.getElementById('themeToggle');
    const html = document.documentElement;
    const savedTheme = localStorage.getItem('theme') || 'dark';

    // Apply saved theme
    html.setAttribute('data-theme', savedTheme);
    if (toggleBtn) {
        updateToggleIcon(toggleBtn, savedTheme);
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateToggleIcon(toggleBtn, newTheme);
        });
    }
}

function updateToggleIcon(btn, theme) {
    if (theme === 'light') {
        btn.classList.remove('bx-moon');
        btn.classList.add('bx-sun');
        btn.style.color = '#f9d423'; // Sun color
    } else {
        btn.classList.remove('bx-sun');
        btn.classList.add('bx-moon');
        btn.style.color = ''; // Reset color
    }
}
