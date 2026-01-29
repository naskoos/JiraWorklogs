(function() {
  'use strict';

  const ALARM_NAME = 'refresh-worklogs';
  const DEFAULT_REFRESH_MINUTES = 15;

  async function getCredentials() {
    const result = await browser.storage.local.get(['jiraBaseUrl', 'jiraEmail', 'jiraApiToken']);
    if (!result.jiraBaseUrl || !result.jiraEmail || !result.jiraApiToken) {
      return null;
    }
    return {
      baseUrl: result.jiraBaseUrl.replace(/\/$/, ''),
      email: result.jiraEmail,
      apiToken: result.jiraApiToken
    };
  }

  function getAuthHeader(email, apiToken) {
    return 'Basic ' + btoa(`${email}:${apiToken}`);
  }

  async function fetchJson(url, credentials) {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': getAuthHeader(credentials.email, credentials.apiToken),
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  function isToday(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    return date.getFullYear() === today.getFullYear() &&
           date.getMonth() === today.getMonth() &&
           date.getDate() === today.getDate();
  }

  function formatBadgeText(seconds) {
    const hours = seconds / 3600;
    if (hours >= 10) {
      return Math.round(hours) + 'h';
    } else if (hours >= 1) {
      return hours.toFixed(1) + 'h';
    } else {
      const minutes = Math.round(seconds / 60);
      return minutes + 'm';
    }
  }

  async function updateBadge() {
    console.log('Updating badge...');
    
    try {
      const credentials = await getCredentials();
      
      if (!credentials) {
        console.log('No credentials found');
        browser.browserAction.setBadgeText({ text: '?' });
        browser.browserAction.setBadgeBackgroundColor({ color: '#e0af68' });
        browser.browserAction.setTitle({ title: 'Jira Worklog - Not configured' });
        return;
      }

      console.log('Fetching account info...');
      const me = await fetchJson(`${credentials.baseUrl}/rest/api/3/myself`, credentials);
      const accountId = me.accountId;
      console.log('Account ID:', accountId);

      // FIXED: Use /rest/api/3/search/jql endpoint
      const jql = encodeURIComponent(`worklogAuthor = "${accountId}" AND worklogDate = startOfDay()`);
      const searchUrl = `${credentials.baseUrl}/rest/api/3/search/jql?jql=${jql}&fields=summary&maxResults=100`;
      console.log('Searching issues...');
      const searchData = await fetchJson(searchUrl, credentials);
      const issues = searchData.issues || [];
      console.log('Found issues:', issues.length);

      let totalSeconds = 0;
      let issuesWorkedOn = 0;

      for (const issue of issues) {
        const worklogUrl = `${credentials.baseUrl}/rest/api/3/issue/${issue.key}/worklog`;
        const worklogData = await fetchJson(worklogUrl, credentials);
        const worklogs = worklogData.worklogs || [];
        
        let issueHasWorkToday = false;
        
        for (const worklog of worklogs) {
          if (worklog.author?.accountId !== accountId) continue;
          if (!worklog.started || !isToday(worklog.started)) continue;
          
          totalSeconds += worklog.timeSpentSeconds || 0;
          issueHasWorkToday = true;
        }
        
        if (issueHasWorkToday) issuesWorkedOn++;
      }

      console.log('Total seconds:', totalSeconds);

      const badgeText = formatBadgeText(totalSeconds);
      browser.browserAction.setBadgeText({ text: badgeText });
      browser.browserAction.setBadgeBackgroundColor({ color: '#7aa2f7' });
      
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      browser.browserAction.setTitle({ 
        title: `Jira Worklog: ${hours}h ${minutes}m (${issuesWorkedOn} issues)` 
      });

      await browser.storage.local.set({
        lastTotalSeconds: totalSeconds,
        lastIssuesCount: issuesWorkedOn,
        lastUpdate: Date.now()
      });

      console.log('Badge updated successfully');

    } catch (err) {
      console.error('Badge update failed:', err);
      browser.browserAction.setBadgeText({ text: '!' });
      browser.browserAction.setBadgeBackgroundColor({ color: '#f7768e' });
      browser.browserAction.setTitle({ title: 'Jira Worklog - Error: ' + err.message });
    }
  }

  async function setupAlarm() {
    const result = await browser.storage.local.get(['refreshMinutes']);
    const minutes = result.refreshMinutes || DEFAULT_REFRESH_MINUTES;
    
    await browser.alarms.clear(ALARM_NAME);
    
    browser.alarms.create(ALARM_NAME, {
      delayInMinutes: minutes,
      periodInMinutes: minutes
    });
    
    console.log(`Refresh alarm set for every ${minutes} minutes`);
  }

  browser.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_NAME) {
      updateBadge();
    }
  });

  browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local') {
      if (changes.refreshMinutes) {
        setupAlarm();
      }
      if (changes.jiraBaseUrl || changes.jiraEmail || changes.jiraApiToken) {
        updateBadge();
      }
    }
  });

  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'refresh') {
      updateBadge().then(() => sendResponse({ success: true }));
      return true;
    }
  });

  setupAlarm();
  updateBadge();
})();
