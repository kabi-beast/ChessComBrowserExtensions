// Popup script for Chess Streamer Detector

class PopupController {
  constructor() {
    this.currentGame = null;
    this.elements = {};
    this.init();
  }

  init() {
    this.cacheElements();
    this.bindEvents();
    this.loadCurrentGame();
    this.loadSettings();
  }

  cacheElements() {
    // Game status elements
    this.elements.noGame = document.getElementById('noGame');
    this.elements.gameDetected = document.getElementById('gameDetected');
    this.elements.opponentName = document.getElementById('opponentName');
    this.elements.platform = document.getElementById('platform');

    // Streamer info elements
    this.elements.streamerInfo = document.getElementById('streamerInfo');
    this.elements.notStreamer = document.getElementById('notStreamer');
    this.elements.isStreamer = document.getElementById('isStreamer');
    this.elements.streamStatus = document.getElementById('streamStatus');
    this.elements.offline = document.getElementById('offline');
    this.elements.live = document.getElementById('live');
    this.elements.liveDetails = document.getElementById('liveDetails');
    this.elements.streamTitle = document.getElementById('streamTitle');
    this.elements.streamGame = document.getElementById('streamGame');
    this.elements.viewerCount = document.getElementById('viewerCount');
    this.elements.watchStream = document.getElementById('watchStream');
    this.elements.platformList = document.getElementById('platformList');

    // Settings elements
    this.elements.settingsToggle = document.getElementById('settingsToggle');
    this.elements.settingsPanel = document.getElementById('settingsPanel');
    this.elements.twitchApiKey = document.getElementById('twitchApiKey');
    this.elements.youtubeApiKey = document.getElementById('youtubeApiKey');
    this.elements.saveSettings = document.getElementById('saveSettings');
    this.elements.settingsStatus = document.getElementById('settingsStatus');

    // Footer elements
    this.elements.lastUpdate = document.getElementById('lastUpdate');
    this.elements.refreshButton = document.getElementById('refreshButton');
  }

  bindEvents() {
    // Settings toggle
    this.elements.settingsToggle.addEventListener('click', () => {
      this.toggleSettings();
    });

    // Save settings
    this.elements.saveSettings.addEventListener('click', () => {
      this.saveSettings();
    });

    // Watch stream button
    this.elements.watchStream.addEventListener('click', () => {
      this.openStream();
    });

    // Refresh button
    this.elements.refreshButton.addEventListener('click', () => {
      this.refreshData();
    });
  }

  async loadCurrentGame() {
    try {
      const result = await chrome.storage.local.get(['currentGame']);
      this.currentGame = result.currentGame;

      if (this.currentGame && this.isRecentGame()) {
        this.displayGameInfo();
        this.displayStreamerInfo();
      } else {
        this.displayNoGame();
      }

      this.updateLastUpdateTime();
    } catch (error) {
      console.error('Error loading current game:', error);
      this.displayNoGame();
    }
  }

  isRecentGame() {
    if (!this.currentGame || !this.currentGame.timestamp) {
      return false;
    }
    
    // Consider game recent if it's within the last 10 minutes
    const tenMinutes = 10 * 60 * 1000;
    return Date.now() - this.currentGame.timestamp < tenMinutes;
  }

  displayNoGame() {
    this.elements.noGame.style.display = 'block';
    this.elements.gameDetected.style.display = 'none';
    this.elements.streamerInfo.style.display = 'none';
  }

  displayGameInfo() {
    this.elements.noGame.style.display = 'none';
    this.elements.gameDetected.style.display = 'block';
    this.elements.streamerInfo.style.display = 'block';

    this.elements.opponentName.textContent = this.currentGame.opponent;
    this.elements.platform.textContent = this.currentGame.platform;
    this.elements.platform.className = `platform-badge ${this.currentGame.platform}`;
  }

  displayStreamerInfo() {
    const streamerInfo = this.currentGame.streamerInfo;

    if (!streamerInfo || !streamerInfo.isStreamer) {
      this.elements.notStreamer.style.display = 'block';
      this.elements.isStreamer.style.display = 'none';
      return;
    }

    this.elements.notStreamer.style.display = 'none';
    this.elements.isStreamer.style.display = 'block';

    // Display stream status
    if (streamerInfo.isLive) {
      this.elements.offline.style.display = 'none';
      this.elements.live.style.display = 'block';
      this.displayLiveDetails(streamerInfo.liveInfo);
    } else {
      this.elements.offline.style.display = 'block';
      this.elements.live.style.display = 'none';
      this.elements.liveDetails.style.display = 'none';
    }

    // Display platforms
    this.displayPlatforms(streamerInfo.platforms);
  }

  displayLiveDetails(liveInfo) {
    if (!liveInfo) {
      this.elements.liveDetails.style.display = 'none';
      return;
    }

    this.elements.liveDetails.style.display = 'block';
    this.elements.streamTitle.textContent = liveInfo.title || 'Live Stream';
    
    if (liveInfo.game) {
      this.elements.streamGame.textContent = liveInfo.game;
      this.elements.streamGame.style.display = 'inline';
    } else {
      this.elements.streamGame.style.display = 'none';
    }

    if (liveInfo.viewers) {
      this.elements.viewerCount.textContent = this.formatViewerCount(liveInfo.viewers);
      this.elements.viewerCount.style.display = 'inline';
    } else {
      this.elements.viewerCount.style.display = 'none';
    }

    // Store stream URL for opening
    this.streamUrl = liveInfo.url;
  }

  displayPlatforms(platforms) {
    this.elements.platformList.innerHTML = '';
    
    platforms.forEach(platform => {
      const tag = document.createElement('span');
      tag.className = 'platform-tag';
      tag.textContent = platform;
      this.elements.platformList.appendChild(tag);
    });
  }

  formatViewerCount(count) {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  }

  toggleSettings() {
    const isVisible = this.elements.settingsPanel.style.display !== 'none';
    this.elements.settingsPanel.style.display = isVisible ? 'none' : 'block';
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get(['twitchApiKey', 'youtubeApiKey']);
      this.elements.twitchApiKey.value = result.twitchApiKey || '';
      this.elements.youtubeApiKey.value = result.youtubeApiKey || '';
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  async saveSettings() {
    const twitchKey = this.elements.twitchApiKey.value.trim();
    const youtubeKey = this.elements.youtubeApiKey.value.trim();

    try {
      // Send to background script
      const response = await chrome.runtime.sendMessage({
        action: 'setApiKeys',
        keys: {
          twitch: twitchKey,
          youtube: youtubeKey
        }
      });

      if (response.success) {
        this.showSettingsStatus('Settings saved successfully!', 'success');
      } else {
        this.showSettingsStatus('Error saving settings: ' + response.error, 'error');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      this.showSettingsStatus('Error saving settings', 'error');
    }
  }

  showSettingsStatus(message, type) {
    this.elements.settingsStatus.textContent = message;
    this.elements.settingsStatus.className = `settings-status ${type}`;
    
    setTimeout(() => {
      this.elements.settingsStatus.textContent = '';
      this.elements.settingsStatus.className = 'settings-status';
    }, 3000);
  }

  openStream() {
    if (this.streamUrl) {
      chrome.tabs.create({ url: this.streamUrl });
    }
  }

  async refreshData() {
    this.elements.refreshButton.style.opacity = '0.5';
    
    try {
      // Get current tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (tab) {
        // Send message to content script to check for game
        const response = await chrome.tabs.sendMessage(tab.id, { action: 'getGameStatus' });
        
        if (response && response.gameActive && response.opponent) {
          // Trigger opponent detection
          await chrome.runtime.sendMessage({
            action: 'opponentDetected',
            opponent: response.opponent,
            platform: response.platform
          });
        }
      }
      
      // Reload current game data
      await this.loadCurrentGame();
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      this.elements.refreshButton.style.opacity = '1';
    }
  }

  updateLastUpdateTime() {
    if (this.currentGame && this.currentGame.timestamp) {
      const date = new Date(this.currentGame.timestamp);
      const timeString = date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      this.elements.lastUpdate.textContent = `Last updated: ${timeString}`;
    } else {
      this.elements.lastUpdate.textContent = 'Last updated: Never';
    }
  }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});