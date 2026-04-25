document.getElementById('fillBtn').addEventListener('click', async () => {
  const status = document.getElementById('status');
  status.textContent = 'Filling...';

  const { profile } = await chrome.storage.local.get('profile');
  if (!profile) {
    status.textContent = 'âš ï¸ No profile saved. Open Options.';
    return;
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (!tab) {
    status.textContent = 'âš ï¸ No active tab found.';
    return;
  }

  try {
    const result = await chrome.tabs.sendMessage(tab.id, {
      type: 'AUTOFILL',
      profile
    });
    console.log("JobFill Popup: Received result from content script:", result);
    if (result) {
      status.textContent = `âœ… Filled ${result.filled} fields. âš ï¸ ${result.unmatched} unresolved.`;
    }
  } catch (e) {
    status.textContent = 'âš ï¸ Error: Reload the page and try again.';
  }
});

document.getElementById('optionsBtn').addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});
