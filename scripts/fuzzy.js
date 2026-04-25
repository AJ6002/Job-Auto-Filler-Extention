const PROFILE_KEYS = [
  { key: 'identity.firstName',      label: 'First Name Fst Given' },
  { key: 'identity.lastName',       label: 'Last Name Surname Family' },
  { key: 'identity.fullName',       label: 'Full Name Candidate Student Applicant' },
  { key: 'identity.username',       label: 'Username Display Name' },
  { key: 'identity.dob',            label: 'Date of Birth DOB Birthday' },
  { key: 'contact.email',           label: 'Email Address Mail ID' },
  { key: 'contact.alternateEmail',  label: 'Alternate Secondary Email' },
  { key: 'contact.phone',           label: 'Phone Contact Number Mobile Cell' },
  { key: 'education.college',       label: 'College Institution University School' },
  { key: 'education.degree',        label: 'Degree Qualification Program Course' },
  { key: 'education.branch',        label: 'Branch Department Major Specialization Stream' },
  { key: 'education.currentYear',   label: 'Current Year Study Year' },
  { key: 'education.cgpa',          label: 'CGPA GPA Grade Percentage Marks' },
  { key: 'education.graduationYear', label: 'Graduation Year Passing Year' },
  { key: 'career.preferredRole',    label: 'Preferred Target Role Position Job Title' },
  { key: 'career.skills',           label: 'Skills Technologies Expertise Tech Stack' },
  { key: 'career.tools',            label: 'Tools Technologies Software' },
  { key: 'career.experienceSummary', label: 'Experience Summary Work History' },
  { key: 'career.internshipDetails', label: 'Internship Details Work Experience' },
  { key: 'career.projectsSummary',  label: 'Projects Summary Projects' },
  { key: 'links.linkedin',          label: 'LinkedIn URL Profile' },
  { key: 'links.github',            label: 'GitHub URL Profile' },
  { key: 'links.portfolio',         label: 'Portfolio Website Site' },
  { key: 'links.codingProfiles',    label: 'Coding Profiles LeetCode HackerRank Codeforces' },
  { key: 'answers.aboutMe',         label: 'About Me Bio Description Tell me about yourself' },
  { key: 'answers.whyHireMe',       label: 'Why should we hire you Hire Reason' },
  { key: 'answers.strengths',       label: 'Strengths Core Competencies' },
  { key: 'answers.careerGoals',     label: 'Career Goals Future Objectives' },
  { key: 'answers.projectDescription', label: 'Project Description Task Assigned' },
  { key: 'location.city',           label: 'City Town Address Location Provide your complete address' },
  { key: 'location.state',          label: 'State Province Region' },
  { key: 'location.country',        label: 'Country Nation Nationality' },
  { key: 'location.pincode',        label: 'Pincode Zip Code Postal Code ZIP' },
  { key: 'academic.studentId',      label: 'Student ID Enrollment Number PRN Roll No' },
  { key: 'academic.department',     label: 'Department Branch Course' },
  { key: 'academic.courseName',     label: 'Course Name Program Title' },
  { key: 'helpers.defaultUsernamePattern', label: 'Username Pattern' },
  { key: 'helpers.emailAliasPattern', label: 'Email Alias Pattern' }
];

const fuse = new Fuse(PROFILE_KEYS, {
  keys: ['label'],
  threshold: 0.6,
  includeScore: true,
  ignoreLocation: true,
  minMatchCharLength: 2
});

function matchByFuzzy(label) {
  const results = fuse.search(label);
  
  if (results.length > 0) {
    // Increased threshold to catch longer phrases while still being reasonably accurate
    if (results[0].score < 0.6) {
      return results[0].item.key;
    }
  }
  return null;
}

// Support Node.js testing env vs Browser
if (typeof module !== 'undefined' && module.exports && typeof window === 'undefined') {
  module.exports = { matchByFuzzy };
} else {
  window.matchByFuzzy = matchByFuzzy;
}
