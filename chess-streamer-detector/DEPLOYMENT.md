# Chess Streamer Detector - Deployment Guide

## Pre-Deployment Checklist

### 1. Icon Generation
Before deploying, you need to create the required PNG icons:

1. Open `create-icons.html` in your browser
2. Download all four icon sizes (16x16, 32x32, 48x48, 128x128)
3. Save them in the `icons/` folder with the correct names:
   - `icon16.png`
   - `icon32.png` 
   - `icon48.png`
   - `icon128.png`

### 2. API Key Configuration
Ensure you have obtained:
- **Twitch Client ID** from https://dev.twitch.tv/console/apps
- **YouTube API Key** from https://console.cloud.google.com/

### 3. Testing Checklist
- [ ] Extension loads without errors in Chrome Developer Mode
- [ ] Content script detects games on Chess.com
- [ ] Content script detects games on Lichess.org
- [ ] Background script makes API calls successfully
- [ ] Popup displays game information correctly
- [ ] Settings panel saves API keys
- [ ] Extension badge updates when streamers are detected

## Local Testing

### 1. Load Extension in Chrome
```bash
1. Open Chrome and navigate to chrome://extensions/
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the chess-streamer-detector folder
5. Verify the extension appears in your toolbar
```

### 2. Test on Chess Platforms
```bash
1. Go to Chess.com or Lichess.org
2. Start a game against another player
3. Click the extension icon
4. Verify opponent detection works
5. Check if streamer detection works (test with known streamers)
```

### 3. Debug Issues
- Open Chrome DevTools (F12)
- Check Console tab for errors
- Go to chrome://extensions/ and check for error messages
- Use the "Inspect views: background page" link to debug background script

## Chrome Web Store Deployment

### 1. Prepare Store Assets

#### Screenshots (Required)
Create 1280x800 screenshots showing:
- Extension popup with game detected
- Extension popup showing streamer information
- Extension popup with settings panel
- Extension in action on Chess.com
- Extension in action on Lichess.org

#### Store Listing Images
- **Small tile**: 440x280 pixels
- **Large tile**: 920x680 pixels
- **Marquee**: 1400x560 pixels

#### Store Description
```
Chess Streamer Detector automatically identifies when your chess opponents are streamers and shows their live streaming status.

Key Features:
• Automatic game detection on Chess.com and Lichess
• Real-time streamer identification
• Live streaming status with viewer counts
• Direct links to streams
• Support for Twitch and YouTube
• Privacy-focused with minimal data collection

Perfect for chess players who want to know if they're playing against content creators or if their games might be streamed live!
```

### 2. Package Extension

#### Create ZIP File
```bash
# Include these files in your ZIP:
- manifest.json
- content.js
- background.js
- popup.html
- popup.css
- popup.js
- icons/ (folder with all PNG files)
- README.md
- SETUP.md

# Exclude these files:
- create-icons.html
- test.js
- DEPLOYMENT.md
- .git/ (if present)
- node_modules/ (if present)
```

#### Validate Package
- ZIP file should be under 10MB
- All referenced files should be included
- No unnecessary files included

### 3. Chrome Web Store Submission

#### Developer Account Setup
1. Go to https://chrome.google.com/webstore/devconsole/
2. Pay the one-time $5 developer registration fee
3. Verify your identity if required

#### Upload Extension
1. Click "New Item" in the developer console
2. Upload your ZIP file
3. Fill out the store listing:
   - **Name**: Chess Streamer Detector
   - **Summary**: Detect if your chess opponents are streamers
   - **Category**: Productivity
   - **Language**: English
   - **Visibility**: Public

#### Store Listing Details
```
Detailed Description:
Chess Streamer Detector is a Chrome extension that enhances your online chess experience by automatically detecting when your opponents are content creators.

How it works:
1. Play chess on Chess.com or Lichess.org
2. The extension automatically detects your games
3. It checks if your opponent is a streamer on Twitch or YouTube
4. Shows live streaming status and viewer counts
5. Provides direct links to watch their streams

Privacy & Security:
• Only processes usernames visible during active games
• No personal data collection or tracking
• API calls made only when necessary
• All data processing happens locally

Perfect for:
• Chess players curious about their opponents
• Viewers who want to watch games from the player's perspective
• Content creators who want to network with other streamers
• Anyone interested in the chess streaming community

Supported Platforms:
• Chess.com (all game types)
• Lichess.org (all game types)
• Twitch streaming detection
• YouTube Live streaming detection

The extension requires API keys for full functionality (free to obtain from Twitch and YouTube). Detailed setup instructions are provided.
```

#### Permissions Justification
```
• activeTab: Required to detect chess games on supported websites
• storage: Used to cache streamer data and store user settings
• background: Needed for API calls to streaming platforms
• Host permissions: Required to access chess websites and streaming APIs
```

### 4. Review Process

#### Timeline
- **Initial Review**: 1-3 business days for new extensions
- **Updates**: Usually within 24 hours
- **Appeals**: 7-14 days if rejected

#### Common Rejection Reasons
- Missing or unclear privacy policy
- Excessive permissions
- Poor quality screenshots
- Misleading store description
- Code obfuscation

#### Review Checklist
- [ ] All permissions are justified and necessary
- [ ] Store description accurately describes functionality
- [ ] Screenshots clearly show the extension in use
- [ ] Privacy policy addresses data collection (if any)
- [ ] Extension works as described
- [ ] No malicious or suspicious code

## Post-Deployment

### 1. Monitor Performance
- Check Chrome Web Store analytics
- Monitor user reviews and ratings
- Track installation and usage metrics

### 2. User Support
- Respond to user reviews
- Provide support through store listing
- Update documentation based on user feedback

### 3. Updates and Maintenance
- Regular testing on chess platforms (they may change their UI)
- API updates for streaming platforms
- Bug fixes and feature improvements
- Version number updates in manifest.json

### 4. Marketing
- Share on chess communities (Reddit, Discord, forums)
- Reach out to chess streamers for feedback
- Create demo videos showing the extension in action

## Version Management

### Semantic Versioning
- **Major (1.0.0)**: Breaking changes or major new features
- **Minor (1.1.0)**: New features, backward compatible
- **Patch (1.0.1)**: Bug fixes, small improvements

### Update Process
1. Test changes thoroughly in development
2. Update version number in manifest.json
3. Create new ZIP package
4. Upload to Chrome Web Store
5. Add release notes describing changes

## Legal Considerations

### Privacy Policy
Even though this extension collects minimal data, consider adding a privacy policy:
- What data is collected (usernames during active games)
- How data is used (streamer detection only)
- Data retention (cached for 5 minutes)
- Third-party services (Twitch/YouTube APIs)

### Terms of Service
Consider basic terms covering:
- Acceptable use
- API rate limiting
- Service availability
- Limitation of liability

### API Compliance
- Follow Twitch API Terms of Service
- Follow YouTube API Terms of Service
- Respect rate limits and usage guidelines
- Properly attribute API usage where required