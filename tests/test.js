const fs = require('fs');
const path = require('path');
const vm = require('vm');

console.log("🚀 Starting Local Tests for JobFill AI Engine\n");

// 1. Create an isolated environment (like a small browser window) so we don't need imports/exports
const context = {
  console: console,
  window: {} // Standalone Fuse.js binds to window or this
};
vm.createContext(context);

function loadScript(filename) {
  try {
    const filePath = path.join(__dirname, '..', 'scripts', filename);
    const code = fs.readFileSync(filePath, 'utf8');
    vm.runInContext(code, context);
    console.log(`✅ Loaded ${filename} successfully.`);
  } catch (err) {
    console.error(`❌ Failed to load ${filename}:`, err.message);
  }
}

// 2. Load the layers into our virtual "browser"
loadScript('mappings.js');
loadScript('fuse.js');
loadScript('fuzzy.js');

console.log("\n------------------------------------------------");
console.log("🔍 TESTING LAYER 1: Regex Matching Engine");
console.log("------------------------------------------------");

function testRegex(label, expectedMapping) {
  const result = context.matchByRegex(label);
  const icon = result === expectedMapping ? "✅ PASS" : "❌ FAIL";
  console.log(`[${icon}] Label: "${label}"\n          -> Expected: ${expectedMapping} | Got: ${result}`);
}

// Exact match tests
testRegex("First Name", "firstName");
testRegex("E-mail Address", "email");
// Edge case mappings
testRegex("passing year", "graduationYear");
testRegex("Candidate name", "fullName");
testRegex("Tell us a secret", null); // Should fall through to Layer 2/3

console.log("\n------------------------------------------------");
console.log("🔍 TESTING LAYER 2: Fuzzy Matching Engine");
console.log("------------------------------------------------");

function testFuzzy(label, expectedMapping) {
  const result = context.matchByFuzzy(label);
  const icon = result === expectedMapping ? "✅ PASS" : "❌ FAIL";
  console.log(`[${icon}] Label: "${label}"\n          -> Expected: ${expectedMapping} | Got: ${result}`);
}

// Typo tests and alternate names
testFuzzy("Fst Name", "identity.firstName"); // Typo
testFuzzy("Nationalty", "location.country"); // Best fit in new schema
testFuzzy("ZIP CODE", "location.pincode"); // Synonym in the array
testFuzzy("Provide your complete address", "location.city");
testFuzzy("What is the meaning of life?", null); // Complete mismatch should yield null

console.log("\n🎉 All local sync tests completed. Look for passing indicators above.");

console.log("\n------------------------------------------------");
console.log("🧠 TESTING LAYER 3: LLM Gemini API Testing");
console.log("------------------------------------------------");

async function testGeminiAPI() {
  const apiKey = "YOUR_API_KEY_HERE";
  
  const dummyProfile = {
    identity: {
      fullName: "Akshay Jadhav",
      firstName: "Akshay",
      lastName: "Jadhav",
      username: "akshay_j"
    },
    contact: {
      email: "akshay@example.com",
      alternateEmail: "",
      phone: "1234567890"
    },
    education: {
      college: "Example University",
      degree: "Bachelor of Technology",
      branch: "Computer Science",
      currentYear: "Final Year",
      cgpa: "9.0",
      graduationYear: "2024"
    },
    career: {
      preferredRole: "Full Stack Developer",
      skills: ["JavaScript", "Node.js", "React", "Python"],
      tools: ["Git", "VS Code", "Docker"],
      experienceSummary: "Passionate developer with experience in AI and Web extensions.",
      internshipDetails: "Worked on JobFill AI at TechCorp.",
      projectsSummary: "Built various automation tools using Gemini API."
    },
    links: {
      linkedin: "linkedin.com/in/akshay",
      github: "github.com/akshay",
      portfolio: "akshay.dev",
      codingProfiles: "leetcode.com/akshay"
    },
    answers: {
      aboutMe: "I love building software that solves real-world problems.",
      whyHireMe: "I am a quick learner and a strong problem solver.",
      strengths: "Adaptability, Leadership, Technical Expertise.",
      careerGoals: "To lead engineering teams in building innovative products.",
      projectDescription: "An AI-powered form filling engine using Fuse.js and Gemini."
    },
    location: {
      city: "Mumbai",
      state: "Maharashtra",
      country: "India"
    },
    academic: {
      studentId: "12345678",
      department: "Engineering",
      courseName: "B.Tech Computer Science"
    },
    helpers: {
      defaultUsernamePattern: "{firstName}.{lastName}",
      emailAliasPattern: "{email}+{site}@gmail.com"
    }
  };

  const availableKeys = [];
  for (const category in dummyProfile) {
    for (const key in dummyProfile[category]) {
      availableKeys.push(`${category}.${key}`);
    }
  }

  const unmatchedFields = [
    "Fst Name",
    "Provide your complete address",
    "When can you join us?",
    "URL to your professional profile",
    "CGPA / Percentage"
  ];

  const prompt = `You are a form-filling assistant. Match each form field label to the correct profile key.

Profile data:
${JSON.stringify(dummyProfile, null, 2)}

Unmatched form field labels:
${JSON.stringify(unmatchedFields)}

Rules:
- Only return mappings you are CONFIDENT about
- If unsure, omit the field entirely (do not guess)
- Return pure JSON only: { "fieldLabel": "category.profileKey" }
- Profile keys available: ${availableKeys.join(', ')}`;

  console.log("⏳ Sending tricky fields to Gemini 2.5 Flash...");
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
            maxOutputTokens: 1000,
            responseMimeType: "application/json" // Force JSON mode
          }
        })
      }
    );

    if (!res.ok) {
       console.error(`❌ HTTP Error: ${res.status} - ${res.statusText}`);
       const errorText = await res.text();
       console.error("Details:", errorText);
       return;
    }

    const data = await res.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    
    // Robust cleaning
    let cleaned = raw.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```json\n?/, '').replace(/```$/, '').trim();
    }

    try {
      const result = JSON.parse(cleaned);
      console.log("✅ LLM Response successfully parsed! Here is the intelligent mapping:\n");
      console.table(result);
    } catch (parseErr) {
      console.error("❌ JSON Parse Failed. Raw Response from Gemini:");
      console.log("------------------------------------------------");
      console.log(raw);
      console.log("------------------------------------------------");
      console.error("Error Details:", parseErr.message);
    }

  } catch (err) {
    console.error("❌ LLM API Call Failed:", err);
  }
}

testGeminiAPI();

