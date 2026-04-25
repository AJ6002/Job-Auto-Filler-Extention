# JobFill AI Engine - Project Documentation

## Project Overview
This project appears to be the testing suite for the **JobFill AI Engine**, an application designed to automatically fill out forms by mapping form field labels to standard profile keys (like `firstName`, `email`, `address`, etc.). 

*(Note: The actual source code files like `mappings.js`, `fuse.js`, and `fuzzy.js` reside outside the current workspace scope in a `scripts` directory. This summary is derived from the testing architecture.)*

## Tech Stack
* **Runtime:** Node.js
* **Fuzzy Matching:** Fuse.js
* **AI / LLM:** Google Gemini API (`gemini-2.5-flash`)
* **Testing:** Custom isolation environment utilizing Node's `vm` module to simulate a browser-like `window` context.

## Architecture & Data Flow
The core matching engine employs a three-tiered fallback architecture to maximize form-filling accuracy:

### 1. Layer 1: Regex Matching Engine
* **Purpose:** Handles exact matches and common edge-case mappings.
* **Mechanism:** Uses predefined regular expressions (presumably located in `mappings.js`) to match labels (e.g., "Candidate name" maps to `fullName`, "passing year" maps to `graduationYear`).

### 2. Layer 2: Fuzzy Matching Engine
* **Purpose:** Handles typos and synonyms.
* **Mechanism:** Utilizes `Fuse.js` (loaded via `fuse.js` and initialized in `fuzzy.js`). If Layer 1 fails to find a match, Layer 2 attempts a fuzzy search against known keys and synonyms (e.g., "Fst Name" maps to `firstName`, "ZIP CODE" maps to `pincode`).

### 3. Layer 3: LLM Gemini API
* **Purpose:** The final fallback for tricky, ambiguous, or completely unmatched fields.
* **Mechanism:** If both Layer 1 and Layer 2 fail, the unmatched fields, along with the user's profile data, are sent to the Gemini API (`gemini-2.5-flash`). The LLM intelligently infers the correct mapping using context and rules, returning a structured JSON response.

## Folder Map & Key Patterns
* **`tests/`**
  * `test.js`: The main orchestration file for local sync tests. It uses Node's `vm` module to create an isolated execution context, loading the core script files from the `../scripts/` directory to test Layer 1 (Regex), Layer 2 (Fuzzy), and Layer 3 (LLM) matching logic sequentially.
* **`scripts/`** *(Inferred from `test.js`)*
  * `mappings.js`: Contains Layer 1 Regex mapping rules.
  * `fuse.js`: The Fuse.js library for Layer 2.
  * `fuzzy.js`: Contains the initialization and logic for Layer 2 fuzzy matching.

## Profile Schema (Categorized)
The system now utilizes a structured, categorized profile schema to organize user data efficiently.

| Category | Description | Key Fields |
| :--- | :--- | :--- |
| **Identity** | Basic personal info | `fullName`, `firstName`, `lastName`, `username` |
| **Contact** | Communication details | `email`, `alternateEmail`, `phone` |
| **Education** | Academic background | `college`, `degree`, `branch`, `graduationYear`, `cgpa` |
| **Career** | Professional details | `preferredRole`, `skills`, `tools`, `experienceSummary` |
| **Links** | Social & portfolios | `linkedin`, `github`, `portfolio`, `codingProfiles` |
| **Answers** | Reusable responses | `aboutMe`, `whyHireMe`, `strengths`, `careerGoals` |
| **Location** | Geographical info | `city`, `state`, `country` |
| **Academic** | Form-specific IDs | `studentId`, `department`, `courseName` |
| **Helpers** | Pattern generators | `defaultUsernamePattern`, `emailAliasPattern` |

## Key Patterns
* **Graceful Degradation:** The system prioritizes fast, cheap, and deterministic local matching (Regex -> Fuzzy) before falling back to the slower, more expensive, but highly intelligent LLM API.
* **Dot-Notation Mapping:** For the LLM fallback (Layer 3), mappings are returned using dot-notation (e.g., `identity.firstName`) to preserve the relationship between categories and fields.
* **Prompt Engineering:** The LLM prompt is structured to ensure pure JSON output, providing clear rules (e.g., "If unsure, omit the field entirely") and injecting the available profile keys to constrain the model's output to valid mappings.