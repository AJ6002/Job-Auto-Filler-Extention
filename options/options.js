const ALL_FIELDS = [
  'firstName', 'lastName', 'fullName', 'username',
  'email', 'alternateEmail', 'phone',
  'college', 'degree', 'branch', 'currentYear', 'cgpa', 'graduationYear',
  'preferredRole', 'skills', 'tools', 'experienceSummary', 'internshipDetails', 'projectsSummary',
  'linkedin', 'github', 'portfolio', 'codingProfiles',
  'aboutMe', 'whyHireYou', 'strengths', 'careerGoals', 'projectDescription',
  'city', 'state', 'country',
  'studentId', 'department', 'courseName',
  'defaultUsernamePattern', 'emailAliasPattern'
];

document.addEventListener('DOMContentLoaded', loadOptions);
document.getElementById('saveBtn').addEventListener('click', saveOptions);

function loadOptions() {
  chrome.storage.local.get(['profile', 'settings'], (data) => {
    if (data.settings && data.settings.geminiApiKey) {
      document.getElementById('geminiApiKey').value = data.settings.geminiApiKey;
    }
    
    if (data.profile) {
      const flat = Object.values(data.profile).reduce((acc, s) => ({...acc, ...s}), {});
      
      ALL_FIELDS.forEach(f => {
        if (document.getElementById(f) && flat[f]) {
          document.getElementById(f).value = flat[f];
        }
      });
    }
  });
}

function saveOptions() {
  function getVal(id) { return document.getElementById(id)?.value || ''; }
  const profile = {
    identity: { firstName: getVal('firstName'), lastName: getVal('lastName'), fullName: getVal('fullName'), username: getVal('username') },
    contact: { email: getVal('email'), alternateEmail: getVal('alternateEmail'), phone: getVal('phone') },
    education: { college: getVal('college'), degree: getVal('degree'), branch: getVal('branch'), currentYear: getVal('currentYear'), cgpa: getVal('cgpa'), graduationYear: getVal('graduationYear') },
    career: { preferredRole: getVal('preferredRole'), skills: getVal('skills'), tools: getVal('tools'), experienceSummary: getVal('experienceSummary'), internshipDetails: getVal('internshipDetails'), projectsSummary: getVal('projectsSummary') },
    links: { linkedin: getVal('linkedin'), github: getVal('github'), portfolio: getVal('portfolio'), codingProfiles: getVal('codingProfiles') },
    reusableAnswers: { aboutMe: getVal('aboutMe'), whyHireYou: getVal('whyHireYou'), strengths: getVal('strengths'), careerGoals: getVal('careerGoals'), projectDescription: getVal('projectDescription') },
    location: { city: getVal('city'), state: getVal('state'), country: getVal('country') },
    academic: { studentId: getVal('studentId'), department: getVal('department'), courseName: getVal('courseName') },
    accountHelpers: { defaultUsernamePattern: getVal('defaultUsernamePattern'), emailAliasPattern: getVal('emailAliasPattern') }
  };

  const settings = { geminiApiKey: document.getElementById('geminiApiKey').value };

  chrome.storage.local.set({ profile, settings }, () => {
    const status = document.getElementById('status');
    status.style.display = 'block';
    setTimeout(() => { status.style.display = 'none'; }, 3000);
  });
}
