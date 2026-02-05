# Chess Streamer Detector - Setup Guide

## Quick Start

1. **Load the Extension**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked" and select the `chess-streamer-detector` folder
   - The extension icon should appear in your toolbar

2. **Configure API Keys** (Required for full functionality)
   - Click the extension icon to open the popup
   - Click "Settings" at the bottom
   - Enter your API keys (see API Setup section below)
   - Click "Save Settings"

3. **Test the Extension**
   - Go to Chess.com or Lichess.org
   - Start playing a game against another player
   - Click the extension icon to see if your opponent is detected

## API Setup

### Twitch API Setup

1. **Create a Twitch Application**
   - Go to https://dev.twitch.tv/console/apps
   - Click "Register Your Application"
   - Fill in the form:
     - Name: "Chess Streamer Detector" (or any name)
     - OAuth Redirect URLs: `http://localhost`
     - Category: "Browser Extension"
   - Click "Create"

2. **Get Your Client ID**
   - After creation, click "Manage" on your application
   - Copy the "Client ID" - this is what you'll enter in the extension settings

3. **Get Access Token** (Advanced)
   - For production use, you'll need to implement OAuth flow
   - For testing, you can use the Client Credentials flow:
   ```bash
   curl -X POST 'https://id.twitch.tv/oauth2/token' \
   -H 'Content-Type: application/x-www-form-urlencoded' \
   -d 'client_id=YOUR_CLIENT_ID&client_secret=YOUR_CLIENT_SECRET&grant_type=client_credentials'
   ```

### YouTube API Setup

1. **Create a Google Cloud Project**
   - Go to https://console.cloud.google.com/
   - Create a new project or select existing one
   - Enable the YouTube Data API v3

2. **Create API Key**
   - Go to "Credentials" in the Google Cloud Console
   - Click "Create Credentials" → "API Key"
   - Copy the API key - this is what you'll enter in the extension settings

3. **Restrict the API Key** (Recommended)
   - Click on your API key to edit it
   - Under "API restrictions", select "Restrict key"
   - Choose "YouTube Data API v3"
   - Under "Application restrictions", you can restrict to specific websites

## Supported Chess Platforms

### Chess.com
- **Game Detection**: Automatically detects live games
- **Username Extraction**: Extracts opponent usernames from game interface
- **Supported Game Types**: Live games, daily games (when actively playing)

### Lichess.org
- **Game Detection**: Automatically detects live games
- **Username Extraction**: Extracts opponent usernames from game interface
- **Supported Game Types**: All game types (bullet, blitz, rapid, classical)

## Supported Streaming Platforms

### Twitch
- **Streamer Detection**: Checks if username exists on Twitch
- **Live Status**: Detects if streamer is currently live
- **Stream Info**: Shows stream title, game, viewer count
- **Direct Link**: One-click access to stream

### YouTube
- **Streamer Detection**: Searches for YouTube channels
- **Live Status**: Detects live streams
- **Stream Info**: Shows stream title
- **Direct Link**: One-click access to stream

## Troubleshooting

### Extension Not Detecting Games
1. **Check Supported Sites**: Make sure you're on Chess.com or Lichess.org
2. **Refresh the Page**: Sometimes a page refresh helps with detection
3. **Check Console**: Open Developer Tools (F12) and check for errors
4. **Manual Refresh**: Click the refresh button in the extension popup

### API Issues
1. **Invalid API Keys**: Double-check your Twitch Client ID and YouTube API key
2. **Rate Limiting**: APIs have rate limits - wait a few minutes if you hit them
3. **CORS Errors**: These are normal for browser extensions making API calls

### No Streamer Found
1. **Username Variations**: Streamers might use different usernames on different platforms
2. **Platform Coverage**: We only check Twitch and YouTube currently
3. **Cache**: Results are cached for 5 minutes - wait or refresh manually

## Privacy & Security

- **Data Collection**: Only processes usernames visible during active games
- **API Calls**: Only made when a game is detected
- **Storage**: API keys stored locally in Chrome's sync storage
- **No Tracking**: No personal data is collected or transmitted

## Development

### File Structure
```
chess-streamer-detector/
├── manifest.json          # Extension configuration
├── content.js             # Injected into chess websites
├── background.js          # Handles API calls
├── popup.html             # Extension popup interface
├── popup.css              # Popup styling
├── popup.js               # Popup functionality
├── icons/                 # Extension icons
└── README.md              # Documentation
```

### Testing Locally
1. Make changes to the code
2. Go to `chrome://extensions/`
3. Click the refresh icon on your extension
4. Test on a chess website

### Adding New Chess Platforms
1. Update `manifest.json` to include new domains
2. Add detection logic in `content.js`
3. Test username extraction on the new platform

### Adding New Streaming Platforms
1. Add API integration in `background.js`
2. Update the UI in `popup.html` and `popup.js`
3. Add platform-specific styling in `popup.css`

## API Rate Limits

### Twitch API
- **Helix API**: 800 requests per minute
- **Client Credentials**: 30 requests per minute per client ID

### YouTube Data API
- **Default Quota**: 10,000 units per day
- **Search**: 100 units per request
- **Videos**: 1 unit per request

## Future Enhancements

- Support for more chess platforms (Chess24, etc.)
- Integration with more streaming platforms (Facebook Gaming, etc.)
- Streamer statistics and history
- Notification system for when streamers go live
- Better username matching algorithms