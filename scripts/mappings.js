const FIELD_MAP = {
  firstName:      [/first.?name/i, /given.?name/i, /forename/i],
  lastName:       [/last.?name/i, /surname/i, /family.?name/i],
  fullName:       [/full.?name/i, /your.?name/i, /applicant.?name/i,
                   /candidate.?name/i, /name.?of.?(the\s)?(student|applicant|candidate)/i,
                   /legal.?name/i, /participant.?name/i],
  email:          [/e.?mail/i, /email.?address/i, /contact.?email/i, /institute.?email/i, /mail.?id/i],
  phone:          [/phone/i, /mobile/i, /contact.?number/i, /cell/i, /contact/i],
  dob:            [/date.?of.?birth/i, /birth.?date/i, /dob/i],
  college:        [/college/i, /institution/i, /institute/i, /university/i, /school/i],
  degree:         [/degree/i, /qualification/i, /program/i, /course/i],
  branch:         [/branch/i, /major/i, /specialization/i, /stream/i, /department/i],
  cgpa:           [/cgpa/i, /gpa/i, /grade/i, /percentage/i, /marks/i],
  graduationYear: [/graduation.?year/i, /passing.?year/i, /year.?of.?(passing|graduation)/i],
  linkedin:       [/linkedin/i],
  github:         [/github/i],
  portfolio:      [/portfolio/i, /website/i, /personal.?site/i],
  currentCTC:     [/current.?ctc/i, /current.?salary/i, /present.?salary/i],
  expectedCTC:    [/expected.?ctc/i, /expected.?salary/i, /desired.?salary/i],
  noticePeriod:   [/notice.?period/i, /joining.?time/i, /available.?from/i],
  skills:         [/skills/i, /technologies/i, /tech.?stack/i, /expertise/i]
};

function matchByRegex(label) {
  for (const [key, patterns] of Object.entries(FIELD_MAP)) {
    if (patterns.some(p => p.test(label))) return key;
  }
  return null;
}