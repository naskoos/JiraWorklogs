(function() {
  'use strict';

  const elements = {
    loading: document.getElementById('loading'),
    error: document.getElementById('error'),
    errorMessage: document.getElementById('error-message'),
    notConfigured: document.getElementById('not-configured'),
    content: document.getElementById('content'),
    hoursValue: document.getElementById('hours-value'),
    issuesCount: document.getElementById('issues-count'),
    currentDate: document.getElementById('current-date'),
    refreshBtn: document.getElementById('refresh-btn'),
    settingsBtn: document.getElementById('settings-btn'),
    retryBtn: document.getElementById('retry-btn'),
    openSettingsBtn: document.getElementById('open-settings-btn')
  };

  function formatDate(date) {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  function formatSeconds(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours && minutes) return `${hours}h ${minutes}m`;
    if (hours) return `${hours}h 0m`;
    return `0h ${minutes}m`;
  }

  function showState(state) {
    elements.loading.classList.add('hidden');
    elements.error.classList.add('hidden');
    elements.notConfigured.classList.add('hidden');
    elements.content.classList.add('hidden');
    
    if (state === 'loading') elements.loading.classList.remove('hidden');
    else if (state === 'error') elements.error.classList.remove('hidden');
    else if (state === 'not-configured') elements.notConfigured.classList.remove('hidden');
    else if (state === 'content') elements.content.classList.remove('hidden');
  }

  function showError(message) {
    elements.errorMessage.textContent = message;
    showState('error');
  }

  async function loadCachedData() {
    showState('loading');

    try {
      const result = await browser.storage.local.get([
        'jiraBaseUrl', 'jiraEmail', 'jiraApiToken',
        'lastTotalSeconds', 'lastIssuesCount', 'lastUpdate'
      ]);

      // Check if configured
      if (!result.jiraBaseUrl || !result.jiraEmail || !result.jiraApiToken) {
        showState('not-configured');
        return;
      }

      // Check if we have cached data
      if (result.lastUpdate && result.lastTotalSeconds !== undefined) {
        elements.hoursValue.textContent = formatSeconds(result.lastTotalSeconds);
        elements.issuesCount.textContent = result.lastIssuesCount || 0;
        showState('content');
      } else {
        // No cached data, trigger refresh
        await refreshData();
      }
    } catch (err) {
      console.error('Error loading cached data:', err);
      showError('Failed to load data');
    }
  }

  async function refreshData() {
    showState('loading');
    
    try {
      // Tell background script to refresh
      await browser.runtime.sendMessage({ action: 'refresh' });
      
      // Wait a moment for data to be updated
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Reload cached data
      const result = await browser.storage.local.get(['lastTotalSeconds', 'lastIssuesCount']);
      
      if (result.lastTotalSeconds !== undefined) {
        elements.hoursValue.textContent = formatSeconds(result.lastTotalSeconds);
        elements.issuesCount.textContent = result.lastIssuesCount || 0;
        showState('content');
      } else {
        showError('No data available');
      }
    } catch (err) {
      console.error('Error refreshing:', err);
      showError('Failed to refresh');
    }
  }

  function openSettings() {
    browser.runtime.openOptionsPage();
  }

  function init() {
    elements.currentDate.textContent = formatDate(new Date());
    elements.refreshBtn.addEventListener('click', refreshData);
    elements.settingsBtn.addEventListener('click', openSettings);
    elements.retryBtn.addEventListener('click', refreshData);
    elements.openSettingsBtn.addEventListener('click', openSettings);
    loadCachedData();
  }

  init();
})();
