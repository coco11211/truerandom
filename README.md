# TrueRandom Generator

A professional-grade True Random Number Generator (TRNG) system that uses physical entropy sources including webcam noise, microphone static, and chaotic timers with advanced bit-whitening algorithms.

![TrueRandom Generator](assets/icon.svg)

## Features

### Entropy Sources
- **Webcam Noise Extraction** - Captures random noise from webcam sensor at 30 FPS
- **Microphone Static Analysis** - Extracts entropy from high-frequency audio noise
- **Chaotic Timer Variance** - Uses high-resolution timer jitter and scheduling chaos

### Bit-Whitening Algorithms
- **SHA-256** - Cryptographic hash-based whitening
- **Von Neumann Extractor** - Classic debiasing algorithm
- **XOR Mixing** - Fast entropy combination
- **Combined Mode** - Multi-stage whitening for maximum quality

### Advanced Features
- Real-time entropy visualization
- Statistical quality testing (Frequency, Runs, Serial, Poker tests)
- Multiple output formats (Hex, Binary, Decimal, Base64, UUID)
- Configurable data types (Bytes, Integer, Float, Range)
- Entropy pool monitoring
- Generation statistics and metrics
- Export functionality
- Beautiful dark mode interface

## Installation

### Prerequisites
- Node.js 16+ and npm
- Windows 11 (primary target)
- Webcam and microphone (for full entropy sources)

### Quick Start

1. Clone or download the repository:
```bash
cd truerandom
```

2. Install dependencies:
```bash
npm install
```

3. Run the application:
```bash
npm start
```

### Building for Windows

Build a Windows installer:
```bash
npm run build:win
```

This will create:
- `dist/TrueRandom Generator Setup.exe` - Windows installer
- `dist/TrueRandom Generator.exe` - Portable executable

## Usage

### Basic Usage

1. **Launch the application** - The app will automatically start collecting entropy from all available sources

2. **Wait for entropy to accumulate** - Watch the "Entropy Pool" meter in the header fill up

3. **Configure your output**:
   - Select output format (Hexadecimal, Binary, etc.)
   - Choose data type (Bytes, Integer, Float, or Range)
   - Set the amount of data to generate

4. **Click "Generate"** - Your truly random data will appear in the output panel

### Entropy Sources

Each entropy source can be toggled on/off independently:

- **Webcam Noise**: Extracts randomness from pixel noise in your webcam feed
- **Microphone Static**: Captures entropy from ambient audio noise
- **Chaotic Timers**: Uses high-precision timing variations

Quality bars show real-time entropy quality for each source (green = high quality).

### Output Formats

- **Hexadecimal** - Standard hex bytes (e.g., `a3 4f 2e b9`)
- **Binary** - Binary representation (e.g., `10100011 01001111`)
- **Decimal** - Decimal byte values (e.g., `163, 79, 46, 185`)
- **Base64** - Base64 encoded string
- **UUID v4** - Standard UUID format

### Data Types

- **Bytes** - Generate raw random bytes (1-1024 bytes)
- **Integer** - Generate a random 64-bit integer
- **Float** - Generate a random float between 0 and 1
- **Range** - Generate a random integer within a specific range

### Whitening Algorithms

Select the bit-whitening algorithm to use:

- **SHA-256** - Cryptographic hash for maximum security
- **Von Neumann** - Classical debiasing (reduces output by ~50%)
- **XOR Mixing** - Fast entropy combination
- **Combined (Best)** - All algorithms in sequence (recommended)

### Entropy Testing

Click "Run Full Test Suite" to run statistical randomness tests:

- **Frequency Test** - Checks bit balance (equal 0s and 1s)
- **Runs Test** - Analyzes bit run lengths
- **Serial Test** - Tests bit pattern distribution
- **Poker Test** - Checks segment randomness

Results show PASS/FAIL status based on statistical significance.

### Export & Save

- **Copy to Clipboard** - Click the copy icon to copy output
- **Save to File** - Click the save icon to export to a file
- **Export Statistics** - Save entropy metrics as JSON

## Technical Details

### Entropy Collection

The application collects entropy from three independent sources:

1. **Webcam Noise**: Captures frames at 30 FPS and samples random pixel values, extracting the least significant bits which contain sensor noise.

2. **Microphone Static**: Continuously samples audio at the system sample rate, focusing on high-frequency components that contain environmental noise.

3. **Chaotic Timers**: Uses `performance.now()` with microsecond precision to capture timing jitter from system scheduling, interrupt handling, and other chaotic processes.

### Bit-Whitening Process

Raw entropy often contains bias and correlations. The whitening algorithms remove these imperfections:

- **Von Neumann Extractor**: Pairs of bits (01→0, 10→1, discard 00 and 11)
- **XOR Mixing**: Splits pool in half and XORs corresponding bits
- **SHA-256**: Cryptographically strong mixing and avalanche effect
- **Combined**: Applies all three in sequence for maximum quality

### Entropy Pool

The system maintains an entropy pool of up to 8,192 bits. When you generate random data, bits are extracted from this pool and whitened according to your algorithm selection. The pool continuously refills from active entropy sources.

### Statistical Quality Metrics

The application performs real-time statistical analysis:

- **Bit Balance**: Ratio of 1s to 0s (ideal: 0.500)
- **Chi-Square**: Goodness-of-fit test for uniformity
- **Generation Rate**: Bytes per second being generated
- **Entropy Quality**: Per-source quality score (0-1)

## Security Considerations

### When to Use

TrueRandom Generator is suitable for:
- Cryptographic key generation
- Secure password creation
- Lottery and gaming applications
- Scientific simulations requiring high-quality randomness
- Security tokens and nonces

### Limitations

- **Physical Source Required**: For true randomness, your hardware must have functioning webcam/microphone
- **Environmental Factors**: Entropy quality depends on environmental noise
- **Not Deterministic**: Cannot reproduce sequences
- **Collection Rate**: Limited by hardware sampling rates

### Best Practices

1. **Enable All Sources**: Use all three entropy sources for maximum quality
2. **Use Combined Whitening**: Select "Combined (Best)" for critical applications
3. **Check Quality Metrics**: Ensure entropy quality is >80% before generating
4. **Run Statistical Tests**: Verify output quality with the test suite
5. **Allow Pool to Fill**: Wait for sufficient entropy accumulation

## Architecture

```
┌─────────────────────────────────────────────┐
│           TrueRandom Application            │
├─────────────────────────────────────────────┤
│  Electron Main Process (main.js)            │
│  - Window Management                        │
│  - IPC Handlers                             │
│  - File Operations                          │
└─────────────────────────────────────────────┘
                    │
┌─────────────────────────────────────────────┐
│  Renderer Process (index.html)              │
├─────────────────────────────────────────────┤
│  Entropy Engine (entropy-engine.js)         │
│  ├─ Webcam Collector                        │
│  ├─ Microphone Collector                    │
│  ├─ Timer Collector                         │
│  ├─ Entropy Pool (8KB)                      │
│  └─ Whitening Algorithms                    │
│                                             │
│  Application Logic (app.js)                 │
│  ├─ UI Controller                           │
│  ├─ Visualization Engine                    │
│  ├─ Format Converters                       │
│  └─ Statistical Tests                       │
│                                             │
│  UI Layer (styles.css)                      │
│  └─ Dark Mode Interface                     │
└─────────────────────────────────────────────┘
```

## Troubleshooting

### "Insufficient entropy" Error
- Wait a few seconds for the entropy pool to fill
- Check that entropy sources are enabled
- Verify webcam/microphone permissions

### Low Entropy Quality
- Ensure good lighting for webcam
- Check for ambient noise for microphone
- Close other applications to reduce system load

### Webcam/Microphone Not Working
- Grant browser/app permissions when prompted
- Check device drivers are installed
- Try restarting the application

### Performance Issues
- Disable unused entropy sources
- Reduce visualization quality
- Close other resource-intensive applications

## Development

### Project Structure
```
truerandom/
├── main.js              # Electron main process
├── index.html           # Application UI structure
├── styles.css           # Dark mode styling
├── entropy-engine.js    # Core TRNG engine
├── app.js              # Application logic
├── package.json        # Dependencies and build config
├── assets/             # Icons and images
└── README.md           # This file
```

### Technologies Used
- **Electron** - Cross-platform desktop framework
- **HTML5 Canvas** - Real-time visualization
- **Web Crypto API** - SHA-256 implementation
- **WebRTC** - Webcam and microphone access
- **Performance API** - High-resolution timers

## License

MIT License - See LICENSE file for details

## Credits

Developed with advanced entropy collection techniques and cryptographic best practices.

## Version

1.0.0 - Initial Release

---

**Warning**: While this generator uses physical entropy sources and professional whitening algorithms, for critical cryptographic applications, always use well-tested, certified random number generators and follow your organization's security policies.
