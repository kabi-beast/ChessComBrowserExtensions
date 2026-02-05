# Chess Streamer Detector - Known Issues & Solutions

## Critical Issues That Must Be Fixed Before Testing

### 1. Missing PNG Icons (BLOCKING)

**Issue**: The extension requires PNG icons but only has an SVG file.

**Impact**: Extension will fail to load in Chrome.

**Files Affected**: 
- [`manifest.json`](manifest.json) references PNG files that don't exist
- [`icons/`](icons/) folder only contains `icon.svg`

**Solution**: 
1. Open [`create-icons.html`](create-icons.html) in a browser
2. Download all 4 PNG files (16x16, 32x32, 48x48, 128x128)
3. Save them in the `icons/` folder

**Status**: ⚠️ **MUST FIX BEFORE TESTING**

### 2. Missing Twitch Access Token Implementation (HIGH)

**Issue**: [`background.js`](background.js:144) calls `getTwitchAccessToken()` but this function is not implemented.

**Impact**: Twitch API calls will fail, preventing streamer detection.

**Code Location**: Line 144 in [`background.js`](background.js:144)
```javascript
'Authorization': `Bearer ${await this.getTwitchAccessToken()}`
```

**Solution**: Implement OAuth flow or use Client Credentials flow:
```javascript
async getTwitchAccessToken() {
  if (!this.twitchAccessToken) {
    const response = await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `client_id=${this.apiKeys.twitch}&client_secret=${this.apiKeys.twitchSecret}&grant_type=client_credentials`
    });
    const data = await response.json();
    this.twitchAccessToken = data.access_token;
  }
  return this.twitchAccessToken;
}
```

**Status**: ⚠️ **HIGH PRIORITY**

## Potential Issues & Workarounds

### 3. Chess.com DOM Selector Fragility (MEDIUM)

**Issue**: Chess.com frequently updates their UI, which can break username extraction.

**Impact**: Extension may fail to detect opponents on Chess.com.

**Code Location**: [`content.js`](content.js:85-91) - Multiple selectors used as fallback

**Current Mitigation**: Extension uses multiple selector fallbacks
```javascript
const selectors = [
  '.player-component .player-username',
  '.game-players .player-username', 
  '[data-cy="player-username"]',
  '.username',
  '.player-info .username'
];
```

**Monitoring**: Check console for "No opponent detected" messages

**Status**: ✅ **MITIGATED**

### 4. Lichess Username Detection Edge Cases (MEDIUM)

**Issue**: Lichess usernames in URLs may not always match display names.

**Impact**: May miss some streamers who use different usernames on streaming platforms.

**Code Location**: [`content.js`](content.js:134-138)

**Workaround**: Extension checks both href attributes and text content

**Status**: ✅ **ACCEPTABLE**

### 5. API Rate Limiting (MEDIUM)

**Issue**: Twitch and YouTube APIs have rate limits that could be exceeded with heavy usage.

**Impact**: Temporary failures in streamer detection.

**Mitigation**: 
- 5-minute caching implemented in [`background.js`](background.js:6)
- Graceful error handling in API calls

**Monitoring**: Watch for 429 HTTP status codes in console

**Status**: ✅ **MITIGATED**

### 6. Cross-Origin Request Issues (LOW)

**Issue**: Some API calls might be blocked by CORS policies.

**Impact**: API requests could fail in certain browser configurations.

**Mitigation**: Extension uses proper host_permissions in [`manifest.json`](manifest.json:13-18)

**Status**: ✅ **MITIGATED**

## Performance Concerns

### 7. DOM Polling Frequency (LOW)

**Issue**: Extension checks for games every 5 seconds plus on DOM mutations.

**Impact**: Potential battery drain on mobile devices or performance impact.

**Code Location**: [`content.js`](content.js:52)
```javascript
setInterval(() => this.checkForGame(), 5000);
```

**Optimization**: Could be reduced to 10-15 seconds for better performance

**Status**: ✅ **ACCEPTABLE**

### 8. Memory Usage from Caching (LOW)

**Issue**: Cache grows over time without cleanup.

**Impact**: Potential memory leak with extended usage.

**Code Location**: [`background.js`](background.js:5-6)

**Solution**: Implement cache cleanup:
```javascript
cleanupCache() {
  const now = Date.now();
  for (const [key, value] of this.cache.entries()) {
    if (now - value.timestamp > this.cacheExpiry) {
      this.cache.delete(key);
    }
  }
}
```

**Status**: ⚠️ **SHOULD FIX**

## Security Considerations

### 9. API Key Storage (MEDIUM)

**Issue**: API keys stored in Chrome sync storage are accessible to other extensions.

**Impact**: Potential API key exposure.

**Mitigation**: Uses Chrome's secure storage API

**Recommendation**: Consider local storage instead of sync storage for sensitive keys

**Status**: ✅ **ACCEPTABLE**

### 10. Content Script Injection (LOW)

**Issue**: Content script runs on all chess.com and lichess.org pages.

**Impact**: Minimal - only reads DOM, doesn't modify

**Status**: ✅ **ACCEPTABLE**

## Browser Compatibility

### 11. Manifest V3 Compatibility (LOW)

**Issue**: Extension uses Manifest V3 which is required for new Chrome extensions.

**Impact**: Won't work on older browsers that don't support Manifest V3.

**Status**: ✅ **BY DESIGN**

### 12. Service Worker Limitations (LOW)

**Issue**: Background script is a service worker with limited lifetime.

**Impact**: May need to reinitialize state periodically.

**Mitigation**: Extension properly handles service worker lifecycle

**Status**: ✅ **HANDLED**

## Testing Recommendations

### Priority 1 (Must Fix)
1. ✅ Generate PNG icons using [`create-icons.html`](create-icons.html)
2. ⚠️ Implement `getTwitchAccessToken()` function
3. ⚠️ Add Twitch Client Secret to settings

### Priority 2 (Should Fix)
1. ⚠️ Implement cache cleanup mechanism
2. ⚠️ Add error handling for network failures
3. ⚠️ Add user feedback for API configuration issues

### Priority 3 (Nice to Have)
1. 📝 Reduce DOM polling frequency
2. 📝 Add support for more chess platforms
3. 📝 Improve username matching algorithms

## Monitoring During Testing

Watch for these console messages:
- ❌ `Error checking Twitch:` - API issues
- ❌ `Error checking for game:` - DOM parsing issues  
- ❌ `No opponent detected` - Username extraction failures
- ✅ `Game detected against [username]` - Successful detection
- ✅ `Cache hit for [username]` - Caching working

## Quick Fixes for Common Issues

### Extension Won't Load
```bash
# Check if icons exist
ls chess-streamer-detector/icons/*.png
# Should show: icon16.png icon32.png icon48.png icon128.png
```

### Twitch Detection Fails
1. Check if Client ID is set in extension settings
2. Implement missing `getTwitchAccessToken()` function
3. Add Client Secret to settings

### Game Detection Fails
1. Check browser console for errors
2. Try refreshing the chess website
3. Verify you're in an active game (not analysis mode)

## Future Improvements

1. **Better Error Handling**: More user-friendly error messages
2. **Offline Mode**: Cache more data for offline functionality  
3. **Multiple Platforms**: Support for Chess24, Chess.org, etc.
4. **Stream Notifications**: Alert when followed streamers go live
5. **Statistics**: Track streamer encounter statistics