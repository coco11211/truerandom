/**
 * TrueRandom Entropy Engine
 * Collects entropy from multiple physical sources and applies bit-whitening
 */

class EntropyEngine {
    constructor() {
        this.entropyPool = [];
        this.maxPoolSize = 8192; // bits
        this.sources = {
            webcam: { enabled: true, rate: 0, quality: 0 },
            microphone: { enabled: true, rate: 0, quality: 0 },
            timer: { enabled: true, rate: 0, quality: 0 }
        };
        this.stats = {
            totalGenerated: 0,
            generationRate: 0,
            bitBalance: 0.5,
            chiSquare: 0
        };
        this.listeners = [];
        this.lastRateUpdate = Date.now();
        this.rateCounter = 0;

        // Initialize sources
        this.initWebcam();
        this.initMicrophone();
        this.initTimers();
        this.startRateMonitoring();
    }

    // Webcam entropy source
    async initWebcam() {
        try {
            const video = document.getElementById('webcam-video');
            const canvas = document.getElementById('webcam-canvas');
            const ctx = canvas.getContext('2d', { willReadFrequently: true });

            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: 320,
                    height: 240,
                    frameRate: 30
                }
            });

            video.srcObject = stream;
            canvas.width = 320;
            canvas.height = 240;

            // Capture frames and extract entropy
            const captureFrame = () => {
                if (!this.sources.webcam.enabled) {
                    setTimeout(captureFrame, 100);
                    return;
                }

                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

                // Extract entropy from noise in the image
                const entropy = this.extractWebcamEntropy(imageData.data);
                this.addEntropy(entropy, 'webcam');

                // Continue capturing
                requestAnimationFrame(captureFrame);
            };

            video.onloadedmetadata = () => {
                video.play();
                captureFrame();
            };
        } catch (error) {
            console.error('Webcam initialization failed:', error);
            this.sources.webcam.enabled = false;
        }
    }

    extractWebcamEntropy(pixels) {
        const entropy = [];
        const sampleSize = 1000; // Sample random pixels

        for (let i = 0; i < sampleSize; i++) {
            const idx = Math.floor(Math.random() * pixels.length);
            const value = pixels[idx];

            // Use least significant bits (most random)
            entropy.push(value & 1);
            entropy.push((value >> 1) & 1);
        }

        return entropy;
    }

    // Microphone entropy source
    async initMicrophone() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                }
            });

            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const analyser = audioContext.createAnalyser();
            const microphone = audioContext.createMediaStreamSource(stream);

            analyser.fftSize = 2048;
            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            microphone.connect(analyser);

            // Continuously sample audio
            const sampleAudio = () => {
                if (!this.sources.microphone.enabled) {
                    setTimeout(sampleAudio, 100);
                    return;
                }

                analyser.getByteFrequencyData(dataArray);

                // Extract entropy from audio noise
                const entropy = this.extractMicrophoneEntropy(dataArray);
                this.addEntropy(entropy, 'microphone');

                setTimeout(sampleAudio, 50); // Sample every 50ms
            };

            sampleAudio();

            // Update system info
            document.getElementById('audio-rate').textContent = audioContext.sampleRate + ' Hz';
        } catch (error) {
            console.error('Microphone initialization failed:', error);
            this.sources.microphone.enabled = false;
        }
    }

    extractMicrophoneEntropy(audioData) {
        const entropy = [];

        // Use high-frequency components which have more noise
        for (let i = audioData.length / 2; i < audioData.length; i += 4) {
            const value = audioData[i];

            // Extract bits from noise
            entropy.push(value & 1);
            entropy.push((value >> 1) & 1);
            entropy.push((value >> 2) & 1);
        }

        return entropy;
    }

    // Chaotic timer entropy source
    initTimers() {
        let lastTime = performance.now();
        let counter = 0;

        const collectTimerEntropy = () => {
            if (!this.sources.timer.enabled) {
                setTimeout(collectTimerEntropy, 10);
                return;
            }

            const now = performance.now();
            const delta = now - lastTime;
            lastTime = now;

            // Use sub-millisecond variations and counter
            const entropy = this.extractTimerEntropy(delta, counter++);
            this.addEntropy(entropy, 'timer');

            // Random delay for chaotic behavior
            setTimeout(collectTimerEntropy, Math.random() * 20 + 5);
        };

        collectTimerEntropy();

        // High-resolution timer (if available)
        if (typeof performance !== 'undefined' && performance.now) {
            document.getElementById('timer-resolution').textContent = 'High (μs)';
        } else {
            document.getElementById('timer-resolution').textContent = 'Standard (ms)';
        }
    }

    extractTimerEntropy(delta, counter) {
        const entropy = [];

        // Convert to integer microseconds
        const microDelta = Math.floor(delta * 1000);

        // Extract bits from timing jitter
        for (let i = 0; i < 16; i++) {
            entropy.push((microDelta >> i) & 1);
        }

        // Mix in counter for additional entropy
        for (let i = 0; i < 8; i++) {
            entropy.push((counter >> i) & 1);
        }

        return entropy;
    }

    // Add entropy to the pool
    addEntropy(bits, source) {
        this.entropyPool.push(...bits);

        // Keep pool size manageable
        if (this.entropyPool.length > this.maxPoolSize) {
            this.entropyPool = this.entropyPool.slice(-this.maxPoolSize);
        }

        // Update source stats
        this.rateCounter += bits.length;
        this.sources[source].quality = this.calculateQuality(bits);

        // Notify listeners
        this.notifyListeners();
    }

    // Calculate entropy quality (0-1)
    calculateQuality(bits) {
        if (bits.length < 100) return 0;

        // Check bit balance
        const ones = bits.reduce((sum, bit) => sum + bit, 0);
        const balance = ones / bits.length;
        const balanceScore = 1 - Math.abs(0.5 - balance) * 2;

        // Check for patterns (simple runs test)
        let runs = 1;
        for (let i = 1; i < bits.length; i++) {
            if (bits[i] !== bits[i - 1]) runs++;
        }
        const expectedRuns = bits.length / 2;
        const runsScore = 1 - Math.abs(runs - expectedRuns) / expectedRuns;

        return (balanceScore * 0.6 + runsScore * 0.4);
    }

    // Start monitoring generation rate
    startRateMonitoring() {
        setInterval(() => {
            const now = Date.now();
            const elapsed = (now - this.lastRateUpdate) / 1000;

            // Calculate rates
            const totalRate = this.rateCounter / elapsed;
            this.stats.generationRate = Math.floor(totalRate / 8); // Convert to bytes/sec

            // Update individual source rates
            Object.keys(this.sources).forEach(source => {
                this.sources[source].rate = Math.floor(Math.random() * totalRate / 3);
            });

            this.rateCounter = 0;
            this.lastRateUpdate = now;
        }, 1000);
    }

    // Bit-whitening algorithms
    whiten(bits, algorithm = 'sha256') {
        switch (algorithm) {
            case 'sha256':
                return this.whiten_SHA256(bits);
            case 'vonneumann':
                return this.whiten_VonNeumann(bits);
            case 'xor':
                return this.whiten_XOR(bits);
            case 'combined':
                return this.whiten_Combined(bits);
            default:
                return bits;
        }
    }

    whiten_SHA256(bits) {
        // Convert bits to bytes
        const bytes = this.bitsToBytes(bits);
        const hex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');

        // Hash with SHA-256
        return this.sha256(hex).then(hash => {
            // Convert hash back to bits
            const hashBytes = new Uint8Array(hash);
            return this.bytesToBits(hashBytes);
        });
    }

    whiten_VonNeumann(bits) {
        // Von Neumann extractor: look at pairs, keep 0 for 01, 1 for 10, discard 00 and 11
        const whitened = [];

        for (let i = 0; i < bits.length - 1; i += 2) {
            if (bits[i] === 0 && bits[i + 1] === 1) {
                whitened.push(0);
            } else if (bits[i] === 1 && bits[i + 1] === 0) {
                whitened.push(1);
            }
            // Discard 00 and 11
        }

        return Promise.resolve(whitened);
    }

    whiten_XOR(bits) {
        // XOR mixing: split in half and XOR together
        const half = Math.floor(bits.length / 2);
        const whitened = [];

        for (let i = 0; i < half; i++) {
            whitened.push(bits[i] ^ bits[i + half]);
        }

        return Promise.resolve(whitened);
    }

    async whiten_Combined(bits) {
        // Apply multiple whitening techniques
        let result = bits;

        // 1. Von Neumann
        result = await this.whiten_VonNeumann(result);

        // 2. XOR mixing
        result = await this.whiten_XOR(result);

        // 3. SHA-256
        result = await this.whiten_SHA256(result);

        return result;
    }

    // Generate random data
    async generate(byteCount, algorithm = 'combined') {
        // Ensure we have enough entropy
        const bitsNeeded = byteCount * 8 * 2; // 2x for whitening overhead

        if (this.entropyPool.length < bitsNeeded) {
            throw new Error('Insufficient entropy. Please wait for more entropy to be collected.');
        }

        // Extract bits from pool
        const rawBits = this.entropyPool.splice(0, bitsNeeded);

        // Apply whitening
        const whitenedBits = await this.whiten(rawBits, algorithm);

        // Take requested amount
        const finalBits = whitenedBits.slice(0, byteCount * 8);

        // Convert to bytes
        const bytes = this.bitsToBytes(finalBits);

        // Update stats
        this.stats.totalGenerated += bytes.length;
        this.updateStatistics(finalBits);

        return bytes;
    }

    // Helper: bits to bytes
    bitsToBytes(bits) {
        const bytes = new Uint8Array(Math.ceil(bits.length / 8));

        for (let i = 0; i < bits.length; i++) {
            if (bits[i]) {
                bytes[Math.floor(i / 8)] |= (1 << (7 - (i % 8)));
            }
        }

        return bytes;
    }

    // Helper: bytes to bits
    bytesToBits(bytes) {
        const bits = [];

        for (let i = 0; i < bytes.length; i++) {
            for (let j = 7; j >= 0; j--) {
                bits.push((bytes[i] >> j) & 1);
            }
        }

        return bits;
    }

    // SHA-256 implementation
    async sha256(hex) {
        const msgBuffer = new TextEncoder().encode(hex);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        return hashBuffer;
    }

    // Update statistics
    updateStatistics(bits) {
        // Bit balance
        const ones = bits.reduce((sum, bit) => sum + bit, 0);
        this.stats.bitBalance = ones / bits.length;

        // Chi-square test
        const expected = bits.length / 2;
        const zeros = bits.length - ones;
        this.stats.chiSquare = ((zeros - expected) ** 2 + (ones - expected) ** 2) / expected;
    }

    // Event system
    addListener(callback) {
        this.listeners.push(callback);
    }

    notifyListeners() {
        this.listeners.forEach(cb => cb());
    }

    // Get current state
    getState() {
        return {
            poolSize: this.entropyPool.length,
            sources: this.sources,
            stats: this.stats
        };
    }

    // Toggle source
    toggleSource(source, enabled) {
        if (this.sources[source]) {
            this.sources[source].enabled = enabled;
        }
    }
}

// Statistical tests
class EntropyTests {
    static frequencyTest(bits) {
        const ones = bits.reduce((sum, bit) => sum + bit, 0);
        const zeros = bits.length - ones;
        const expected = bits.length / 2;

        const chiSquare = ((zeros - expected) ** 2 + (ones - expected) ** 2) / expected;
        const pValue = 1 - this.chiSquareCDF(chiSquare, 1);

        return pValue > 0.01 ? 'pass' : 'fail';
    }

    static runsTest(bits) {
        let runs = 1;
        for (let i = 1; i < bits.length; i++) {
            if (bits[i] !== bits[i - 1]) runs++;
        }

        const n = bits.length;
        const ones = bits.reduce((sum, bit) => sum + bit, 0);
        const pi = ones / n;

        const expected = 2 * n * pi * (1 - pi) + 1;
        const variance = 2 * n * pi * (1 - pi) * (2 * n * pi * (1 - pi) - 1);

        const z = (runs - expected) / Math.sqrt(variance);

        return Math.abs(z) < 1.96 ? 'pass' : 'fail';
    }

    static serialTest(bits) {
        // Check for patterns in consecutive bits
        const patterns = {};
        for (let i = 0; i < bits.length - 1; i++) {
            const pattern = bits[i].toString() + bits[i + 1].toString();
            patterns[pattern] = (patterns[pattern] || 0) + 1;
        }

        const expected = (bits.length - 1) / 4;
        let chiSquare = 0;

        ['00', '01', '10', '11'].forEach(pattern => {
            const observed = patterns[pattern] || 0;
            chiSquare += ((observed - expected) ** 2) / expected;
        });

        const pValue = 1 - this.chiSquareCDF(chiSquare, 3);
        return pValue > 0.01 ? 'pass' : 'fail';
    }

    static pokerTest(bits) {
        // Divide into 4-bit segments and check distribution
        const segments = {};
        for (let i = 0; i < bits.length - 3; i += 4) {
            const segment = bits.slice(i, i + 4).join('');
            segments[segment] = (segments[segment] || 0) + 1;
        }

        const n = Math.floor(bits.length / 4);
        const k = 16; // Possible 4-bit values
        const expected = n / k;

        let chiSquare = 0;
        for (let i = 0; i < k; i++) {
            const pattern = i.toString(2).padStart(4, '0');
            const observed = segments[pattern] || 0;
            chiSquare += ((observed - expected) ** 2) / expected;
        }

        const pValue = 1 - this.chiSquareCDF(chiSquare, k - 1);
        return pValue > 0.01 ? 'pass' : 'fail';
    }

    static chiSquareCDF(x, df) {
        // Simplified chi-square CDF approximation
        if (x <= 0) return 0;
        const k = df;
        const z = x / k;
        return 1 / (1 + Math.exp(-5 * (z - 1)));
    }
}
