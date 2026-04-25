# JobFill AI Engine

An intelligent browser extension that automatically fills out forms using a three-layered matching architecture.

## Features
- **Layer 1: Regex Matching** - Fast and deterministic matching for common fields.
- **Layer 2: Fuzzy Matching** - Uses Fuse.js to handle typos and synonyms with a categorized profile schema.
- **Layer 3: AI Fallback** - Powered by Google Gemini API for complex or ambiguous form fields.

## Project Structure
- `background/`: Extension service worker.
- `icons/`: Extension icons.
- `popup/`: UI for the extension popup.
- `options/`: User settings page.
- `scripts/`: Core logic including the matching engine.
- `tests/`: Local testing suite for verifying matching layers.

## Setup
1. Clone the repository.
2. Load the extension in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the project directory.
3. Configure your profile in the options page.

## Testing
Run the local tests using Node.js:
```bash
node tests/test.js
```

## Security Note
Ensure you never commit your Gemini API Key to source control. Use the options page to securely store it in your browser's local storage.
