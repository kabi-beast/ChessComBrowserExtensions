// Background script for handling API calls and data processing

class StreamerDetectorBackground {
  constructor() {
    this.cache = new Map();
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
    this.apiKeys = {
      twitch: null, // Will need to be set by user
      youtube: null // Will need to be set by user
    };
    this.init();
  }

  init() {
    console.log('Chess Streamer Detector Background: Initialized');
    
    // Listen for messages from content scripts
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      this.handleMessage(request, sender, sendResponse);
      return true; // Keep the message channel open for async responses
    });

    // Load API keys from storage
    this.loadApiKeys();
  }

  async loadApiKeys() {
    try {
      const result = await chrome.storage.sync.get(['twitchApiKey', 'youtubeApiKey']);
      this.apiKeys.twitch = result.twitchApiKey;
      this.apiKeys.youtube = result.youtubeApiKey;
    } catch (error) {
      console.error('Error loading API keys:', error);
    }
  }

  async handleMessage(request, sender, sendResponse) {
    try {
      switch (request.action) {
        case 'opponentDetected':
          await this.handleOpponentDetected(request, sendResponse);
          break;
        case 'getStreamerInfo':
          await this.getStreamerInfo(request.username, sendResponse);
          break;
        case 'setApiKeys':
          await this.setApiKeys(request.keys, sendResponse);
          break;
        default:
          sendResponse({ error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Background script error:', error);
      sendResponse({ error: error.message });
    }
  }

  async handleOpponentDetected(request, sendResponse) {
    const { opponent, platform } = request;
    console.log(`Opponent detected: ${opponent} on ${platform}`);
    
    const streamerInfo = await this.checkIfStreamer(opponent);
    
    // Store the current game info
    await chrome.storage.local.set({
      currentGame: {
        opponent,
        platform,
        streamerInfo,
        timestamp: Date.now()
      }
    });

    // Update extension badge if opponent is a streamer
    if (streamerInfo.isStreamer) {
      const badgeText = streamerInfo.isLive ? 'LIVE' : 'OFF';
      const badgeColor = streamerInfo.isLive ? '#ff0000' : '#808080';
      
      chrome.action.setBadgeText({ text: badgeText });
      chrome.action.setBadgeBackgroundColor({ color: badgeColor });
    } else {
      chrome.action.setBadgeText({ text: '' });
    }

    sendResponse({ success: true, streamerInfo });
  }

  async checkIfStreamer(username) {
    // Check cache first
    const cacheKey = `streamer_${username}`;
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.data;
    }

    const result = {
      isStreamer: false,
      isLive: false,
      platforms: [],
      liveInfo: null
    };

    // Check Twitch
    const twitchInfo = await this.checkTwitchStreamer(username);
    if (twitchInfo.isStreamer) {
      result.isStreamer = true;
      result.platforms.push('twitch');
      if (twitchInfo.isLive) {
        result.isLive = true;
        result.liveInfo = twitchInfo.liveInfo;
      }
    }

    // Check YouTube
    const youtubeInfo = await this.checkYouTubeStreamer(username);
    if (youtubeInfo.isStreamer) {
      result.isStreamer = true;
      result.platforms.push('youtube');
      if (youtubeInfo.isLive && !result.isLive) {
        result.isLive = true;
        result.liveInfo = youtubeInfo.liveInfo;
      }
    }

    // Cache the result
    this.cache.set(cacheKey, {
      data: result,
      timestamp: Date.now()
    });

    return result;
  }

  async checkTwitchStreamer(username) {
    if (!this.apiKeys.twitch) {
      return { isStreamer: false, isLive: false };
    }

    try {
      // First, check if user exists on Twitch
      const userResponse = await fetch(`https://api.twitch.tv/helix/users?login=${username}`, {
        headers: {
          'Client-ID': this.apiKeys.twitch,
          'Authorization': `Bearer ${await this.getTwitchAccessToken()}`
        }
      });

      if (!userResponse.ok) {
        return { isStreamer: false, isLive: false };
      }

      const userData = await userResponse.json();
      if (!userData.data || userData.data.length === 0) {
        return { isStreamer: false, isLive: false };
      }

      const userId = userData.data[0].id;

      // Check if they're currently streaming
      const streamResponse = await fetch(`https://api.twitch.tv/helix/streams?user_id=${userId}`, {
        headers: {
          'Client-ID': this.apiKeys.twitch,
          'Authorization': `Bearer ${await this.getTwitchAccessToken()}`
        }
      });

      if (!streamResponse.ok) {
        return { isStreamer: true, isLive: false };
      }

      const streamData = await streamResponse.json();
      const isLive = streamData.data && streamData.data.length > 0;

      return {
        isStreamer: true,
        isLive,
        liveInfo: isLive ? {
          platform: 'twitch',
          title: streamData.data[0].title,
          game: streamData.data[0].game_name,
          viewers: streamData.data[0].viewer_count,
          url: `https://twitch.tv/${username}`
        } : null
      };
    } catch (error) {
      console.error('Error checking Twitch:', error);
      return { isStreamer: false, isLive: false };
    }
  }

  async checkYouTubeStreamer(username) {
    if (!this.apiKeys.youtube) {
      return { isStreamer: false, isLive: false };
    }

    try {
      // Search for channel by username
      const searchResponse = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&q=${username}&key=${this.apiKeys.youtube}`
      );

      if (!searchResponse.ok) {
        return { isStreamer: false, isLive: false };
      }

      const searchData = await searchResponse.json();
      if (!searchData.items || searchData.items.length === 0) {
        return { isStreamer: false, isLive: false };
      }

      const channelId = searchData.items[0].snippet.channelId;

      // Check for live streams
      const liveResponse = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&type=video&eventType=live&key=${this.apiKeys.youtube}`
      );

      if (!liveResponse.ok) {
        return { isStreamer: true, isLive: false };
      }

      const liveData = await liveResponse.json();
      const isLive = liveData.items && liveData.items.length > 0;

      return {
        isStreamer: true,
        isLive,
        liveInfo: isLive ? {
          platform: 'youtube',
          title: liveData.items[0].snippet.title,
          url: `https://youtube.com/watch?v=${liveData.items[0].id.videoId}`
        } : null
      };
    } catch (error) {
      console.error('Error checking YouTube:', error);
      return { isStreamer: false, isLive: false };
    }
  }

  async getTwitchAccessToken() {
    // This would need to implement OAuth flow for Twitch
    // For now, return a placeholder
    return 'YOUR_TWITCH_ACCESS_TOKEN';
  }

  async getStreamerInfo(username, sendResponse) {
    const info = await this.checkIfStreamer(username);
    sendResponse({ success: true, info });
  }

  async setApiKeys(keys, sendResponse) {
    try {
      await chrome.storage.sync.set({
        twitchApiKey: keys.twitch,
        youtubeApiKey: keys.youtube
      });
      
      this.apiKeys.twitch = keys.twitch;
      this.apiKeys.youtube = keys.youtube;
      
      sendResponse({ success: true });
    } catch (error) {
      sendResponse({ success: false, error: error.message });
    }
  }
}

// Initialize the background script
new StreamerDetectorBackground();