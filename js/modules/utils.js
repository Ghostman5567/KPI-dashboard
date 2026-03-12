export const formatCurrency = (num) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num);
};

export const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
};

export const randomInt = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1) + min);
};

// Sine wave fluctuation for smoother "organic" feel
// time: continuously increasing counter
export const sineFluctuation = (baseValue, time, intensity = 0.05) => {
    const noise = Math.sin(time) * (baseValue * intensity);
    const randomJitter = (Math.random() - 0.5) * (baseValue * (intensity / 2));
    return Math.max(0, Math.floor(baseValue + noise + randomJitter));
};

export const getColorVar = (name) => {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
};
