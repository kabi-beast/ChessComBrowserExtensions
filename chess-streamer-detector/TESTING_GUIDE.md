# Chess Streamer Detector - Complete Testing Guide

## Overview

This guide will help you test the Chess Streamer Detector browser extension that identifies if your chess opponent is a streamer and shows their live status.

## Prerequisites

Before testing, you'll need:

1. **Google Chrome Browser** (or Chromium-based browser)
2. **API Keys** (for full functionality):
   - Twitch API Client ID
   - YouTube Data API Key
3. **Chess.com or Lichess.org account** for testing

## Installation Steps

### Step 1: Generate Icons

The extension requires PNG icons, but only has an SVG file. Generate the required icons:

1. Open [`create-icons.html`](chess-streamer-detector/create-icons.html) in your browser
2. Download all four icon sizes:
   - icon16.png
   - icon32.png  
   - icon48.png
   - icon128.png
3. Save these files in the `chess-streamer-detector/icons/` folder

### Step 2: Load Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **"Load unpacked"**
4. Select the `chess-streamer-detector` folder
5. The extension should appear in your extensions list
6. Pin the extension to your toolbar for easy access

### Step 3: Configure API Keys (Optional but Recommended)

For full streamer detection functionality:

#### Twitch API Setup:
1. Go to https://dev.twitch.tv/console/apps
2. Click "Register Your Application"
3. Fill in:
   - Name: "Chess Streamer Detector"
   - OAuth Redirect URLs: `http://localhost`
   - Category: "Browser Extension"
4. Copy the **Client ID**

#### YouTube API Setup:
1. Go to https://console.cloud.google.com/
2. Create a new project or select existing
3. Enable "YouTube Data API v3"
4. Go to Credentials → Create Credentials → API Key
5. Copy the **API Key**

#### Configure in Extension:
1. Click the extension icon in Chrome toolbar
2. Click "Settings" at the bottom of popup
3. Enter your API keys
4. Click "Save Settings"

## Testing Scenarios

### Test 1: Basic Extension Loading

**Expected Result**: Extension loads without errors

1. Check `chrome://extensions/` - extension should be enabled
2. Click extension icon - popup should open
3. Check browser console (F12) for any errors

### Test 2: Chess Platform Detection

**Expected Result**: Extension detects when you're on a chess site

1. Navigate to https://chess.com or https://lichess.org
2. Click extension icon
3. Should show "Chess platform detected" or similar message

### Test 3: Game Detection

**Expected Result**: Extension detects active chess games

#### On Chess.com:
1. Go to https://chess.com/play/online
2. Start a live game (any time control)
3. Once game starts, click extension icon
4. Should show:
   - "Game detected"
   - Platform: "Chess.com"
   - Opponent username

#### On Lichess:
1. Go to https://lichess.org
2. Click "Play" and start a game
3. Once game starts, click extension icon
4. Should show:
   - "Game detected" 
   - Platform: "Lichess"
   - Opponent username

### Test 4: Streamer Detection (Requires API Keys)

**Expected Result**: Extension checks if opponent is a streamer

1. Start a game against a known streamer (e.g., search for popular chess streamers)
2. Click extension icon during the game
3. Should show:
   - Streamer status (Yes/No)
   - Platform(s) where they stream
   - Live status if applicable

### Test 5: Live Stream Detection

**Expected Result**: Extension shows if streamer is currently live

1. Find a chess streamer who is currently live on Twitch/YouTube
2. Play against them (if possible) or test with their username
3. Extension should show:
   - "🔴 LIVE" indicator
   - Stream title
   - Viewer count
   - "Watch Stream" button

### Test 6: Caching Functionality

**Expected Result**: Extension caches results to reduce API calls

1. Check the same opponent multiple times within 5 minutes
2. Should load faster on subsequent checks
3. Check browser console - should see cache hit messages

## Troubleshooting Common Issues

### Issue: Extension Icon Not Showing
**Solution**: 
- Ensure all icon files (icon16.png, icon32.png, icon48.png, icon128.png) are in the icons folder
- Reload the extension in `chrome://extensions/`

### Issue: "No Game Detected"
**Possible Causes**:
- Not on a supported chess platform (Chess.com, Lichess)
- Game hasn't started yet
- Page needs to be refreshed

**Solutions**:
- Refresh the chess website page
- Start an actual game (not analysis mode)
- Check browser console for JavaScript errors

### Issue: "Streamer Detection Failed"
**Possible Causes**:
- Missing API keys
- Invalid API keys
- Rate limiting from APIs
- Network connectivity issues

**Solutions**:
- Verify API keys are correctly entered
- Check API key permissions and quotas
- Wait a few minutes if rate limited
- Check network connection

### Issue: Opponent Username Not Detected
**Possible Causes**:
- Chess website UI changes
- Game type not supported
- DOM elements not loaded

**Solutions**:
- Try different game types (bullet, blitz, rapid)
- Refresh page and start new game
- Check if playing against computer vs human

## Manual Testing Checklist

- [ ] Extension loads without errors
- [ ] Icons display correctly in Chrome toolbar
- [ ] Popup opens when clicking extension icon
- [ ] Chess.com game detection works
- [ ] Lichess game detection works
- [ ] Opponent username extraction works
- [ ] API keys can be saved in settings
- [ ] Twitch streamer detection works (with API key)
- [ ] YouTube streamer detection works (with API key)
- [ ] Live stream status detection works
- [ ] "Watch Stream" button opens correct URL
- [ ] Caching reduces repeated API calls
- [ ] Extension works across browser restarts

## Performance Testing

### Memory Usage
1. Open Chrome Task Manager (Shift+Esc)
2. Monitor extension memory usage during testing
3. Should remain under 50MB for normal usage

### API Rate Limiting
1. Test multiple opponent checks rapidly
2. Should handle rate limiting gracefully
3. Should show appropriate error messages

### Network Efficiency
1. Monitor network requests in DevTools
2. Should cache results appropriately
3. Should not make unnecessary API calls

## Security Testing

### Permissions Audit
1. Check [`manifest.json`](chess-streamer-detector/manifest.json) permissions
2. Verify only necessary permissions are requested:
   - `activeTab` - for chess website access
   - `storage` - for API key storage
   - `background` - for background processing

### Data Privacy
1. Verify no personal data is transmitted
2. Check that only opponent usernames are processed
3. Confirm API keys are stored locally only

## Automated Testing

The extension includes a test script at [`test.js`](chess-streamer-detector/test.js). To run automated tests:

1. Open browser console on any page
2. Copy and paste the contents of `test.js`
3. Run the test suite
4. Review test results

## Reporting Issues

When reporting issues, include:

1. **Browser version** (Chrome/Edge/etc.)
2. **Extension version** (from manifest.json)
3. **Chess platform** (Chess.com/Lichess)
4. **Steps to reproduce**
5. **Expected vs actual behavior**
6. **Console errors** (if any)
7. **Screenshots** (if helpful)

## Success Criteria

The extension is working correctly if:

✅ Detects chess games on supported platforms  
✅ Extracts opponent usernames accurately  
✅ Identifies streamers when API keys are configured  
✅ Shows live streaming status  
✅ Provides direct links to streams  
✅ Handles errors gracefully  
✅ Performs efficiently without excessive resource usage  

## Next Steps

After successful testing:

1. **Production Deployment**: Follow [`DEPLOYMENT.md`](chess-streamer-detector/DEPLOYMENT.md) for Chrome Web Store submission
2. **User Feedback**: Gather feedback from chess players
3. **Feature Enhancements**: Consider additional streaming platforms or chess sites
4. **Performance Optimization**: Monitor and optimize based on real usage data