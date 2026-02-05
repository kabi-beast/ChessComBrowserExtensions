# Chess Streamer Detector - Quick Start Guide

## What This Extension Does

The Chess Streamer Detector automatically identifies when you're playing chess online and checks if your opponent is a streamer on platforms like Twitch or YouTube. It shows their live streaming status and provides direct links to watch their stream.

## Supported Platforms

- **Chess Sites**: Chess.com, Lichess.org
- **Streaming Platforms**: Twitch, YouTube Live

## Installation Instructions

### Step 1: Generate Required Icons

The extension needs PNG icons but currently only has an SVG file. You need to generate them first:

1. **Open the icon generator**:
   - Navigate to the `chess-streamer-detector` folder
   - Open [`create-icons.html`](create-icons.html) in your web browser
   
2. **Download the icons**:
   - Click each download link to save the PNG files:
     - Download 16x16 icon → Save as `icon16.png`
     - Download 32x32 icon → Save as `icon32.png`
     - Download 48x48 icon → Save as `icon48.png`
     - Download 128x128 icon → Save as `icon128.png`
   
3. **Place icons in the correct folder**:
   - Move all downloaded PNG files to `chess-streamer-detector/icons/`
   - Your icons folder should contain:
     ```
     icons/
     ├── icon.svg (existing)
     ├── icon16.png (new)
     ├── icon32.png (new)
     ├── icon48.png (new)
     └── icon128.png (new)
     ```

### Step 2: Load Extension in Chrome

1. **Open Chrome Extensions page**:
   - Type `chrome://extensions/` in your address bar
   - Or go to Chrome Menu → More Tools → Extensions

2. **Enable Developer Mode**:
   - Toggle the "Developer mode" switch in the top-right corner

3. **Load the extension**:
   - Click "Load unpacked" button
   - Navigate to and select the `chess-streamer-detector` folder
   - Click "Select Folder"

4. **Verify installation**:
   - The extension should appear in your extensions list
   - You should see a chess piece icon in your Chrome toolbar
   - Pin it to the toolbar for easy access

### Step 3: Basic Testing (No API Keys Required)

1. **Test extension popup**:
   - Click the chess piece icon in your toolbar
   - You should see a popup with "No game detected" message

2. **Test chess platform detection**:
   - Go to https://chess.com or https://lichess.org
   - Click the extension icon
   - Should show "Chess platform detected"

3. **Test game detection**:
   - Start a live chess game on either platform
   - Click the extension icon during the game
   - Should show opponent's username and platform

## Optional: API Configuration for Full Features

To enable streamer detection and live status checking, you'll need API keys:

### Quick API Setup

#### For Twitch Detection:
1. Go to https://dev.twitch.tv/console/apps
2. Register a new application:
   - Name: "Chess Streamer Detector"
   - OAuth Redirect: `http://localhost`
   - Category: "Browser Extension"
3. Copy the Client ID

#### For YouTube Detection:
1. Go to https://console.cloud.google.com/
2. Create/select a project
3. Enable "YouTube Data API v3"
4. Create an API Key in Credentials

#### Configure in Extension:
1. Click the extension icon
2. Click "Settings" at the bottom
3. Enter your API keys
4. Click "Save Settings"

## How to Test

### Basic Test (5 minutes)

1. **Load the extension** following steps above
2. **Go to Chess.com or Lichess**
3. **Start a game** against another player
4. **Click the extension icon** - should show:
   - ✅ Game detected
   - ✅ Opponent username
   - ✅ Platform name

### Full Test (with API keys)

1. **Configure API keys** as described above
2. **Play against a known streamer** (search for popular chess streamers)
3. **Check extension popup** - should show:
   - ✅ Streamer status
   - ✅ Live/offline status
   - ✅ Stream details (if live)
   - ✅ "Watch Stream" button

## Troubleshooting

### Extension Won't Load
- **Check icons**: Ensure all 4 PNG icon files are in the `icons/` folder
- **Reload extension**: Go to `chrome://extensions/` and click the reload button
- **Check console**: Look for errors in Chrome DevTools (F12)

### Game Not Detected
- **Supported sites only**: Works on Chess.com and Lichess.org
- **Live games only**: Must be playing against another human (not computer)
- **Refresh page**: Try refreshing the chess website

### Streamer Detection Not Working
- **API keys required**: Streamer detection needs Twitch/YouTube API keys
- **Check API keys**: Verify they're correctly entered in settings
- **Rate limits**: APIs have usage limits - wait if you hit them

## File Structure

Your extension folder should look like this:
```
chess-streamer-detector/
├── manifest.json          # Extension configuration
├── background.js          # API handling
├── content.js            # Chess game detection
├── popup.html            # Extension popup UI
├── popup.js              # Popup functionality
├── popup.css             # Popup styling
├── create-icons.html     # Icon generator
├── test.js               # Test utilities
├── README.md             # Project overview
├── SETUP.md              # Detailed setup guide
├── TESTING_GUIDE.md      # Comprehensive testing
├── DEPLOYMENT.md         # Publishing guide
└── icons/
    ├── icon.svg          # Source icon
    ├── icon16.png        # Required for extension
    ├── icon32.png        # Required for extension
    ├── icon48.png        # Required for extension
    └── icon128.png       # Required for extension
```

## What's Next?

1. **Test thoroughly** using the scenarios in [`TESTING_GUIDE.md`](TESTING_GUIDE.md)
2. **Get API keys** for full functionality
3. **Report issues** if you find any problems
4. **Enjoy** knowing when your chess opponents are streamers!

## Need Help?

- **Detailed setup**: See [`SETUP.md`](SETUP.md)
- **Comprehensive testing**: See [`TESTING_GUIDE.md`](TESTING_GUIDE.md)
- **Deployment info**: See [`DEPLOYMENT.md`](DEPLOYMENT.md)
- **Project overview**: See [`README.md`](README.md)