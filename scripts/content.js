chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'AUTOFILL') {
    console.log("JobFill: Received AUTOFILL message with profile:", message.profile);
    runAutofill(message.profile)
      .then(result => {
        console.log("JobFill: Autofill complete! Result:", result);
        sendResponse(result);
      })
      .catch(err => {
        console.error("JobFill: Autofill failed with error:", err);
        sendResponse({ filled: 0, unmatched: 0, error: err.message });
      });
    return true; // Keep channel open for async
  }
});

async function runAutofill(profile) {
  const flat = flattenProfile(profile);
  const inputs = document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]), textarea, select');
  const unmatched = [];
  const fieldMap = {};

  // Pass 1: Layers 1 & 2 (instant, local)
  for (let i = 0; i < inputs.length; i++) {
    const el = inputs[i];
    const label = getFieldContext(el);
    if (!label) {
       console.log(`JobFill: Skipping input ${i} because no label/context was found. HTML:`, el.outerHTML);
       continue;
    }
    console.log(`JobFill: Found input ${i} with extracted label: "${label}"`);

    let key = await getCachedMapping(label);

    if (!key) key = matchByRegex(label);
    if (!key) key = matchByFuzzy(label);

    if (key && flat[key]) {
      fieldMap[i] = key;
    } else {
      unmatched.push({ index: i, label });
    }
  }

  for (const [i, key] of Object.entries(fieldMap)) {
    injectValue(inputs[i], flat[key]);
  }

  // Pass 2: Layer 3 — LLM for unmatched fields
  if (unmatched.length > 0) {
    const labels = unmatched.map(f => f.label);
    console.log("JobFill: Sending unmatched fields to Gemini:", labels);
    
    const llmResult = await chrome.runtime.sendMessage({
      type: 'RESOLVE_FIELDS',
      unmatchedFields: labels,
      profile
    });

    console.log("JobFill: Received Gemini mappings:", llmResult);

    for (const { index, label } of unmatched) {
      const profileKey = llmResult[label];
      if (profileKey && flat[profileKey]) {
        console.log(`JobFill: AI successfully mapped "${label}" to "${profileKey}" -> Injecting value: ${flat[profileKey]}`);
        injectValue(inputs[index], flat[profileKey]);
        await setCachedMapping(label, profileKey); // cache it for next time
      } else {
        console.log(`JobFill: AI failed to map "${label}" (or profile missing the data)`);
        inputs[index].style.border = '2px solid orange';
        inputs[index].title = 'JobFill: Could not auto-match this field';
      }
    }
  }

  return { filled: Object.keys(fieldMap).length, unmatched: unmatched.length };
}

function getFieldContext(el) {
  // Get all aria attributes
  const ariaLabel = el.getAttribute('aria-label') || '';
  const ariaLabelledBy = el.getAttribute('aria-labelledby')
    ? document.getElementById(el.getAttribute('aria-labelledby'))?.innerText || ''
    : '';

  const labelAttr = [
    el.getAttribute('name'),
    el.getAttribute('placeholder'),
    ariaLabel,
    ariaLabelledBy,
    document.querySelector(`label[for="${el.id}"]`)?.innerText,
    // For Google forms and complex DOMs, search up a few levels for descriptive text
    el.closest('[role="listitem"], .mCQBbe, .freebirdFormviewerViewItemsItemItem')?.innerText || 
    el.closest('div,li,p')?.innerText
  ].filter(Boolean).join(' ');

  // Clean the text to avoid sending massive DOM chunks to fuzzy matcher
  return labelAttr.replace(/\s+/g, ' ').substring(0, 100).trim();
}

function injectValue(el, value) {
  const proto = el.tagName === 'INPUT'
    ? window.HTMLInputElement.prototype
    : window.HTMLTextAreaElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(el, value);
  else el.value = value;

  el.dispatchEvent(new Event('input',  { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  el.style.border = '2px solid #4CAF50';
}

function flattenProfile(profile) {
  return Object.values(profile).reduce((acc, s) => ({...acc, ...s}), {});
}