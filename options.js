(function() {
  'use strict';

  const elements = {
    form: document.getElementById('settings-form'),
    jiraUrl: document.getElementById('jira-url'),
    email: document.getElementById('email'),
    apiToken: document.getElementById('api-token'),
    refreshRate: document.getElementById('refresh-rate'),
    testBtn: document.getElementById('test-btn'),
    message: document.getElementById('message')
  };

  function showMessage(text, type) {
    elements.message.textContent = text;
    elements.message.className = `message ${type}`;
    elements.message.classList.remove('hidden');
    
    if (type === 'success') {
      setTimeout(() => elements.message.classList.add('hidden'), 3000);
    }
  }

  async function loadSettings() {
    const result = await browser.storage.local.get([
      'jiraBaseUrl', 'jiraEmail', 'jiraApiToken', 'refreshMinutes'
    ]);
    if (result.jiraBaseUrl) elements.jiraUrl.value = result.jiraBaseUrl;
    if (result.jiraEmail) elements.email.value = result.jiraEmail;
    if (result.jiraApiToken) elements.apiToken.value = result.jiraApiToken;
    if (result.refreshMinutes) elements.refreshRate.value = result.refreshMinutes;
  }

  async function saveSettings(e) {
    e.preventDefault();
    
    const jiraBaseUrl = elements.jiraUrl.value.trim().replace(/\/$/, '');
    const jiraEmail = elements.email.value.trim();
    const jiraApiToken = elements.apiToken.value.trim();
    const refreshMinutes = parseInt(elements.refreshRate.value, 10);

    if (!jiraBaseUrl || !jiraEmail || !jiraApiToken) {
      showMessage('Please fill in all fields', 'error');
      return;
    }

    try {
      await browser.storage.local.set({ 
        jiraBaseUrl, 
        jiraEmail, 
        jiraApiToken,
        refreshMinutes
      });
      showMessage('Settings saved successfully!', 'success');
    } catch (err) {
      showMessage('Failed to save settings', 'error');
    }
  }

  async function testConnection() {
    const jiraBaseUrl = elements.jiraUrl.value.trim().replace(/\/$/, '');
    const jiraEmail = elements.email.value.trim();
    const jiraApiToken = elements.apiToken.value.trim();

    if (!jiraBaseUrl || !jiraEmail || !jiraApiToken) {
      showMessage('Please fill in all fields first', 'error');
      return;
    }

    elements.testBtn.disabled = true;
    elements.testBtn.textContent = 'Testing...';

    try {
      const response = await fetch(`${jiraBaseUrl}/rest/api/3/myself`, {
        headers: {
          'Authorization': 'Basic ' + btoa(`${jiraEmail}:${jiraApiToken}`),
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        showMessage(`Connected as ${data.displayName}`, 'success');
      } else {
        showMessage(`Connection failed: HTTP ${response.status}`, 'error');
      }
    } catch (err) {
      showMessage('Connection failed - check URL', 'error');
    } finally {
      elements.testBtn.disabled = false;
      elements.testBtn.textContent = 'Test Connection';
    }
  }

  elements.form.addEventListener('submit', saveSettings);
  elements.testBtn.addEventListener('click', testConnection);
  loadSettings();
})();
