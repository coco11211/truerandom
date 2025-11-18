# Windows 11 Setup Guide

Complete guide for setting up and running TrueRandom Generator on Windows 11.

## Prerequisites Installation

### 1. Install Node.js

1. Download Node.js from: https://nodejs.org/
2. Download the LTS (Long Term Support) version for Windows
3. Run the installer (node-vXX.XX.X-x64.msi)
4. Follow the installation wizard:
   - Accept the license agreement
   - Use default installation path
   - **Important**: Check "Automatically install necessary tools"
5. Restart your computer

### 2. Verify Installation

Open PowerShell or Command Prompt and run:

```powershell
node --version
npm --version
```

You should see version numbers like:
```
v20.x.x
10.x.x
```

## Installing TrueRandom Generator

### Option 1: Quick Install (Recommended)

1. Extract the downloaded ZIP file to a folder (e.g., `C:\TrueRandom`)

2. Open PowerShell in that folder:
   - Hold Shift + Right-click in the folder
   - Select "Open PowerShell window here"

3. Install dependencies:
```powershell
npm install
```

4. Run the application:
```powershell
npm start
```

### Option 2: Build Windows Executable

To create a standalone .exe file:

1. Install dependencies (if not already done):
```powershell
npm install
```

2. Build the Windows application:
```powershell
npm run build:win
```

3. Find your application in the `dist` folder:
   - `TrueRandom Generator Setup.exe` - Installer
   - `TrueRandom Generator.exe` - Portable version

4. Run the installer or portable version - no installation needed for portable!

## First Run

### Grant Permissions

When you first launch TrueRandom Generator, you'll be prompted to allow:

1. **Camera Access** - Click "Allow" to enable webcam entropy
2. **Microphone Access** - Click "Allow" to enable audio entropy

These permissions are required for the entropy sources to work.

### Firewall

If Windows Firewall prompts you:
- Select "Private networks" (home/work)
- Click "Allow access"

## Running the Application

### From Source
```powershell
cd C:\TrueRandom
npm start
```

### From Executable
Double-click `TrueRandom Generator.exe` in the dist folder

### Create Desktop Shortcut
1. Right-click `TrueRandom Generator.exe`
2. Select "Create shortcut"
3. Move shortcut to Desktop

## Troubleshooting

### "npm is not recognized"
- Node.js is not installed or not in PATH
- Solution: Reinstall Node.js and restart computer

### "EPERM: operation not permitted"
- Run PowerShell as Administrator
- Right-click PowerShell > "Run as administrator"

### "Execution policy" error
Run this in PowerShell (as Administrator):
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### "Cannot find module 'electron'"
Install dependencies:
```powershell
npm install
```

### Camera/Microphone Not Working
1. Open Windows Settings
2. Go to Privacy & Security > Camera / Microphone
3. Enable for desktop apps
4. Restart TrueRandom Generator

### App Won't Start
1. Check Windows Event Viewer for errors
2. Try deleting `node_modules` folder
3. Run `npm install` again
4. Try `npm start` again

## Performance Tips

### For Best Performance:
1. Close unnecessary applications
2. Ensure good lighting for webcam
3. Have some ambient noise for microphone
4. Use a modern CPU (affects timer entropy)

### If Performance is Slow:
1. Disable unused entropy sources in the app
2. Reduce byte count for generation
3. Use "XOR" whitening instead of "Combined"
4. Pause visualization while generating

## Building from Scratch

If you want to build everything from source:

```powershell
# Clone or extract source code
cd C:\TrueRandom

# Install dependencies
npm install

# Run in development mode
npm start

# Build for production
npm run build:win

# Your executable will be in:
# dist/TrueRandom Generator Setup.exe
# dist/TrueRandom Generator.exe (portable)
```

## Updating

To update to a new version:

1. Download the new version
2. Extract to the same folder (overwrite files)
3. Run `npm install` again
4. Run `npm start`

Or just download the new .exe file and replace the old one.

## Uninstalling

### If installed via Setup.exe:
1. Open Windows Settings
2. Apps > Installed apps
3. Find "TrueRandom Generator"
4. Click ... > Uninstall

### If using portable version:
Simply delete the folder and any shortcuts

## Advanced Configuration

### Changing Window Size
Edit `main.js` and change:
```javascript
width: 1400,
height: 900,
```

### Changing Entropy Pool Size
Edit `entropy-engine.js` and change:
```javascript
this.maxPoolSize = 8192; // bits
```

### Enabling Developer Tools
Edit `main.js` and uncomment:
```javascript
mainWindow.webContents.openDevTools();
```

## System Requirements

**Minimum:**
- Windows 11 (64-bit)
- 4GB RAM
- Webcam (optional but recommended)
- Microphone (optional but recommended)
- 100MB free disk space

**Recommended:**
- Windows 11 (latest update)
- 8GB RAM
- HD Webcam
- Quality microphone
- SSD storage

## Support

For issues:
1. Check the troubleshooting section above
2. Read the main README.md
3. Check that all permissions are granted
4. Try running as Administrator

## Security Notes

- The application does NOT send any data over the network
- All entropy collection happens locally
- Webcam/microphone data is processed in real-time and NOT stored
- Generated random numbers are NOT logged or saved automatically

## Quick Reference

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies |
| `npm start` | Run the app |
| `npm run build:win` | Build Windows executable |

## Next Steps

After installation:
1. Read the main README.md for usage instructions
2. Familiarize yourself with the interface
3. Run the entropy tests to verify quality
4. Start generating truly random data!

Enjoy using TrueRandom Generator!
