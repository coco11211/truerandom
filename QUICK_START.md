# Quick Start Guide

Get up and running with TrueRandom Generator in minutes!

## For Windows 11 Users

### Option 1: Run in Browser (No Installation)
1. Double-click `standalone.html`
2. Allow camera/microphone access when prompted
3. Click "Generate Random Data"
4. Done!

### Option 2: Full Desktop App
1. Install Node.js from https://nodejs.org/ (if not installed)
2. Open PowerShell in the truerandom folder
3. Run: `npm install`
4. Run: `npm start`
5. Enjoy!

### Option 3: Build Executable
1. Follow Option 2 steps 1-3
2. Run: `npm run build:win`
3. Find your .exe in the `dist` folder
4. Run it - no installation needed!

## First Time Setup

When you first run the app:

1. **Allow Camera** - Click "Allow" when prompted
2. **Allow Microphone** - Click "Allow" when prompted
3. **Wait for Entropy** - Watch the entropy pool fill up (takes ~5 seconds)
4. **Generate** - Click the "Generate" button

That's it! You're generating truly random data.

## Basic Usage

1. **Choose Format**: Select output format (Hex, Binary, etc.)
2. **Set Amount**: Enter how many bytes you want
3. **Pick Algorithm**: Choose whitening method (use "Combined" for best quality)
4. **Click Generate**: Get your random data!

## Pro Tips

- **Best Quality**: Enable all three entropy sources
- **Fast Generation**: Use "XOR Mixing" algorithm
- **Crypto Use**: Use "Combined (Best)" algorithm
- **Copy Output**: Click the copy icon to copy to clipboard
- **Save Output**: Click the save icon to save to a file

## Troubleshooting

### Camera/Mic Not Working?
- Grant permissions when prompted
- Check Windows Privacy settings
- Restart the application

### "Insufficient Entropy"?
- Wait a few more seconds
- Check that sources are enabled
- Make sure camera/mic are working

### App Won't Start?
- Install Node.js first
- Run `npm install`
- Check WINDOWS_SETUP.md for detailed help

## Next Steps

- Read the full README.md for all features
- Run entropy tests to verify quality
- Explore different output formats
- Generate cryptographic keys

## Need Help?

- See README.md for detailed documentation
- See WINDOWS_SETUP.md for Windows-specific help
- Check troubleshooting sections

Enjoy your truly random data!
