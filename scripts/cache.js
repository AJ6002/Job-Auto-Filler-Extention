async function getCachedMapping(label) {
  const normalized = label.toLowerCase().trim();
  const { fieldCache = {} } = await chrome.storage.local.get('fieldCache');
  return fieldCache[normalized] || null;
}

async function setCachedMapping(label, profileKey) {
  const normalized = label.toLowerCase().trim();
  const { fieldCache = {} } = await chrome.storage.local.get('fieldCache');
  fieldCache[normalized] = profileKey;
  await chrome.storage.local.set({ fieldCache });
}