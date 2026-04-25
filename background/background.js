chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'RESOLVE_FIELDS') {
    resolveUnknownFields(message.unmatchedFields, message.profile)
      .then(sendResponse);
    return true; // keeps message channel open for async
  }
});

async function resolveUnknownFields(fields, profile) {
  const { settings } = await chrome.storage.local.get('settings');
  const apiKey = settings?.geminiApiKey || '';
  if (!apiKey) {
    console.error("JobFill: No API key found!");
    return {};
  }

  const flatProfile = flattenProfile(profile);
  const prompt = `
You are a form-filling assistant. Match each form field label to the correct profile key.

Profile data:
${JSON.stringify(flatProfile, null, 2)}

Unmatched form field labels:
${JSON.stringify(fields)}

Rules:
- Only return mappings you are CONFIDENT about
- If unsure, omit the field entirely (do not guess)
- Return pure JSON only: { "fieldLabel": "profileKey" }
- Profile keys available: ${Object.keys(flatProfile).join(', ')}
`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { 
            temperature: 0, 
            maxOutputTokens: 2048,
            responseMimeType: "application/json" 
          }
        })
      }
    );

    const data = await res.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    console.log("JobFill background.js: Gemini RAW response:", raw);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const result = JSON.parse(cleaned);
    console.log("JobFill background.js: Gemini PARSED response:", result);
    return result;
  } catch (e) {
    console.error('JobFill background.js LLM Error:', e);
    return {};
  }
}

function flattenProfile(profile) {
  return Object.values(profile).reduce((acc, section) => ({...acc, ...section}), {});
}