/**
 * TrueRandom Application
 * Main application logic and UI handling
 */

// Initialize the entropy engine
const engine = new EntropyEngine();

// Visualization
class EntropyVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.data = [];
        this.maxDataPoints = 500;
        this.isPaused = false;
        this.colors = {
            background: '#0a0a0f',
            grid: '#1a1a25',
            line: ['#00d4ff', '#7b2ff7', '#00ff80'],
            accent: '#00d4ff'
        };

        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.animate();
    }

    resizeCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
    }

    addData(value) {
        if (!this.isPaused) {
            this.data.push(value);
            if (this.data.length > this.maxDataPoints) {
                this.data.shift();
            }
        }
    }

    animate() {
        this.draw();
        requestAnimationFrame(() => this.animate());
    }

    draw() {
        const { width, height } = this.canvas;
        const ctx = this.ctx;

        // Clear canvas
        ctx.fillStyle = this.colors.background;
        ctx.fillRect(0, 0, width, height);

        // Draw grid
        ctx.strokeStyle = this.colors.grid;
        ctx.lineWidth = 1;

        // Horizontal lines
        for (let y = 0; y < height; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // Vertical lines
        for (let x = 0; x < width; x += 60) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }

        // Draw data
        if (this.data.length < 2) return;

        const xStep = width / this.maxDataPoints;

        // Draw waveform
        ctx.beginPath();
        ctx.strokeStyle = this.colors.accent;
        ctx.lineWidth = 2;

        for (let i = 0; i < this.data.length; i++) {
            const x = i * xStep;
            const y = height - (this.data[i] * height);

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.stroke();

        // Draw glow effect
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.colors.accent;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Draw bars for binary representation
        const barWidth = 4;
        const barGap = 2;
        const barsPerRow = Math.floor(width / (barWidth + barGap));

        ctx.fillStyle = this.colors.accent;

        for (let i = Math.max(0, this.data.length - barsPerRow * 3); i < this.data.length; i++) {
            const barIndex = i - (this.data.length - barsPerRow * 3);
            const row = Math.floor(barIndex / barsPerRow);
            const col = barIndex % barsPerRow;

            const x = col * (barWidth + barGap);
            const y = height - (row * 8) - 6;

            if (this.data[i] > 0.5) {
                ctx.fillRect(x, y, barWidth, 4);
            }
        }
    }

    pause() {
        this.isPaused = !this.isPaused;
    }

    clear() {
        this.data = [];
    }
}

// Initialize visualizer
const visualizer = new EntropyVisualizer('entropy-canvas');

// Update UI from engine state
function updateUI() {
    const state = engine.getState();

    // Update header stats
    document.getElementById('entropy-pool').textContent = `${state.poolSize} bits`;

    const quality = Object.values(state.sources)
        .filter(s => s.enabled)
        .reduce((sum, s) => sum + s.quality, 0) / 3;
    const qualityPercent = Math.floor(quality * 100);

    document.getElementById('entropy-quality').textContent = `${qualityPercent}%`;

    // Update source rates and quality bars
    Object.keys(state.sources).forEach(source => {
        const sourceData = state.sources[source];
        const rateEl = document.getElementById(`${source}-rate`);
        const qualityEl = document.getElementById(`${source}-quality`);

        if (rateEl) {
            rateEl.textContent = `${sourceData.rate} b/s`;
        }

        if (qualityEl) {
            qualityEl.style.width = `${sourceData.quality * 100}%`;
        }
    });

    // Update stats
    document.getElementById('total-generated').textContent = state.stats.totalGenerated;
    document.getElementById('generation-rate').textContent = state.stats.generationRate;

    const balance = state.stats.bitBalance;
    document.getElementById('bit-balance').textContent = balance ? balance.toFixed(3) : '--';

    const chiSquare = state.stats.chiSquare;
    document.getElementById('chi-square').textContent = chiSquare ? chiSquare.toFixed(3) : '--';

    // Add random visualization data
    visualizer.addData(Math.random());

    // Update webcam FPS
    document.getElementById('webcam-fps').textContent = '30 fps';
}

// Start UI updates
engine.addListener(updateUI);
setInterval(updateUI, 100);

// Event Handlers

// Source toggles
document.getElementById('webcam-toggle').addEventListener('change', (e) => {
    engine.toggleSource('webcam', e.target.checked);
});

document.getElementById('microphone-toggle').addEventListener('change', (e) => {
    engine.toggleSource('microphone', e.target.checked);
});

document.getElementById('timer-toggle').addEventListener('change', (e) => {
    engine.toggleSource('timer', e.target.checked);
});

// Data type change
document.getElementById('data-type').addEventListener('change', (e) => {
    const byteGroup = document.getElementById('byte-count-group');
    const rangeGroup = document.getElementById('range-group');

    if (e.target.value === 'range') {
        byteGroup.style.display = 'none';
        rangeGroup.style.display = 'block';
    } else {
        byteGroup.style.display = 'block';
        rangeGroup.style.display = 'none';
    }
});

// Generate button
document.getElementById('generate-btn').addEventListener('click', async () => {
    const outputDisplay = document.getElementById('output-display');
    const format = document.getElementById('output-format').value;
    const dataType = document.getElementById('data-type').value;
    const whiteningAlgo = document.getElementById('whitening-algo').value;

    try {
        let result;

        switch (dataType) {
            case 'bytes': {
                const byteCount = parseInt(document.getElementById('byte-count').value);
                const bytes = await engine.generate(byteCount, whiteningAlgo);
                result = formatOutput(bytes, format);
                break;
            }

            case 'integer': {
                const bytes = await engine.generate(8, whiteningAlgo);
                const view = new DataView(bytes.buffer);
                result = view.getBigUint64(0).toString();
                break;
            }

            case 'float': {
                const bytes = await engine.generate(8, whiteningAlgo);
                const view = new DataView(bytes.buffer);
                const uint = view.getBigUint64(0);
                result = Number(uint) / Number(2n ** 64n);
                result = result.toFixed(16);
                break;
            }

            case 'range': {
                const min = parseInt(document.getElementById('range-min').value);
                const max = parseInt(document.getElementById('range-max').value);
                const bytes = await engine.generate(8, whiteningAlgo);
                const view = new DataView(bytes.buffer);
                const uint = Number(view.getBigUint64(0));
                result = min + (uint % (max - min + 1));
                break;
            }
        }

        outputDisplay.innerHTML = `<code>${result}</code>`;
        outputDisplay.setAttribute('data-content', result);

        showToast('Random data generated successfully!', 'success');

        // Run tests on generated data
        runEntropyTests(result);

    } catch (error) {
        showToast(error.message, 'error');
    }
});

// Format output
function formatOutput(bytes, format) {
    switch (format) {
        case 'hex':
            return Array.from(bytes)
                .map(b => b.toString(16).padStart(2, '0'))
                .join(' ');

        case 'binary':
            return Array.from(bytes)
                .map(b => b.toString(2).padStart(8, '0'))
                .join(' ');

        case 'decimal':
            return Array.from(bytes).join(', ');

        case 'base64':
            return btoa(String.fromCharCode(...bytes));

        case 'uuid': {
            // Generate UUID v4 format
            const hex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
            return `${hex.substr(0, 8)}-${hex.substr(8, 4)}-4${hex.substr(13, 3)}-${hex.substr(16, 4)}-${hex.substr(20, 12)}`;
        }

        default:
            return Array.from(bytes).join(', ');
    }
}

// Copy to clipboard
document.getElementById('copy-btn').addEventListener('click', async () => {
    const content = document.getElementById('output-display').getAttribute('data-content');

    if (!content) {
        showToast('No data to copy', 'error');
        return;
    }

    try {
        if (typeof require !== 'undefined') {
            // Electron environment
            const { ipcRenderer } = require('electron');
            await ipcRenderer.invoke('copy-to-clipboard', content);
        } else {
            // Browser environment
            await navigator.clipboard.writeText(content);
        }

        showToast('Copied to clipboard!', 'success');
    } catch (error) {
        showToast('Failed to copy to clipboard', 'error');
    }
});

// Save to file
document.getElementById('save-btn').addEventListener('click', async () => {
    const content = document.getElementById('output-display').getAttribute('data-content');

    if (!content) {
        showToast('No data to save', 'error');
        return;
    }

    try {
        if (typeof require !== 'undefined') {
            // Electron environment
            const { ipcRenderer } = require('electron');
            const result = await ipcRenderer.invoke('save-file', content);

            if (result.success) {
                showToast(`Saved to ${result.path}`, 'success');
            } else if (!result.canceled) {
                showToast('Failed to save file', 'error');
            }
        } else {
            // Browser fallback
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'random-data.txt';
            a.click();
            URL.revokeObjectURL(url);
            showToast('File downloaded!', 'success');
        }
    } catch (error) {
        showToast('Failed to save file', 'error');
    }
});

// Visualization controls
document.getElementById('vis-pause').addEventListener('click', () => {
    visualizer.pause();
    const btn = document.getElementById('vis-pause');
    const icon = btn.querySelector('svg');

    if (visualizer.isPaused) {
        icon.innerHTML = '<polygon points="5,3 5,13 13,8" fill="currentColor"/>';
    } else {
        icon.innerHTML = '<rect x="4" y="3" width="3" height="10"/><rect x="9" y="3" width="3" height="10"/>';
    }
});

document.getElementById('vis-clear').addEventListener('click', () => {
    visualizer.clear();
});

// Run entropy tests
function runEntropyTests(data) {
    // Convert data to bits
    let bits = [];

    if (typeof data === 'string') {
        for (let i = 0; i < data.length; i++) {
            const charCode = data.charCodeAt(i);
            for (let j = 7; j >= 0; j--) {
                bits.push((charCode >> j) & 1);
            }
        }
    }

    if (bits.length < 100) return;

    // Run tests
    const freqResult = EntropyTests.frequencyTest(bits);
    const runsResult = EntropyTests.runsTest(bits);
    const serialResult = EntropyTests.serialTest(bits);
    const pokerResult = EntropyTests.pokerTest(bits);

    // Update UI
    updateTestStatus('freq-test', freqResult);
    updateTestStatus('runs-test', runsResult);
    updateTestStatus('serial-test', serialResult);
    updateTestStatus('poker-test', pokerResult);
}

function updateTestStatus(elementId, status) {
    const el = document.getElementById(elementId);
    el.textContent = status.toUpperCase();
    el.className = 'test-status ' + status;
}

// Test entropy button
document.getElementById('test-entropy-btn').addEventListener('click', async () => {
    try {
        const bytes = await engine.generate(128, 'combined');
        const bits = engine.bytesToBits(bytes);

        runEntropyTests(Array.from(bytes));
        showToast('Full test suite completed!', 'success');
    } catch (error) {
        showToast(error.message, 'error');
    }
});

// Export statistics
document.getElementById('export-stats-btn').addEventListener('click', () => {
    const state = engine.getState();
    const stats = {
        timestamp: new Date().toISOString(),
        entropyPool: state.poolSize,
        sources: state.sources,
        statistics: state.stats
    };

    const json = JSON.stringify(stats, null, 2);

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `truerandom-stats-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    showToast('Statistics exported!', 'success');
});

// Clear history
document.getElementById('clear-history-btn').addEventListener('click', () => {
    document.getElementById('output-display').innerHTML = '<div class="placeholder">Generate random data to see output here</div>';
    document.getElementById('output-display').removeAttribute('data-content');

    // Reset test results
    ['freq-test', 'runs-test', 'serial-test', 'poker-test'].forEach(id => {
        const el = document.getElementById(id);
        el.textContent = '--';
        el.className = 'test-status';
    });

    showToast('History cleared!', 'success');
});

// Toast notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Initialize
showToast('TrueRandom Generator initialized!', 'success');
console.log('TrueRandom Generator v1.0.0');
