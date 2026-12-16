export const ATTENDANCE_STATUS_ORDER = ['P', 'A', 'L', 'PL', 'E'];

export const ATTENDANCE_STATUSES = {
  P: {
    code: 'P',
    label: 'Present',
    shortLabel: 'Present (P)',
    color: '#10b981',
    rgb: '16, 185, 129',
    credited: true,
    description: 'Attended class on time'
  },
  A: {
    code: 'A',
    label: 'Absent',
    shortLabel: 'Absent (A)',
    color: '#f43f5e',
    rgb: '244, 63, 94',
    credited: false,
    description: 'Did not attend class'
  },
  L: {
    code: 'L',
    label: 'Late',
    shortLabel: 'Late (L)',
    color: '#f59e0b',
    rgb: '245, 158, 11',
    credited: true,
    description: 'Arrived late (counted as attended)'
  },
  PL: {
    code: 'PL',
    label: 'Internship Placed',
    shortLabel: 'Placed (PL)',
    color: '#8b5cf6',
    rgb: '139, 92, 246',
    credited: true,
    description: 'Approved internship / placement exemption'
  },
  E: {
    code: 'E',
    label: 'Official Engagement',
    shortLabel: 'Official (E)',
    color: '#06b6d4',
    rgb: '6, 182, 212',
    credited: true,
    description: 'University / official academic duty'
  }
};

export const DEPARTMENTS = [
  'BCA',
  'Computer Science',
  'Information Technology',
  'Data Science'
];

export const SEMESTERS = [1, 2, 3, 4, 5, 6];
export const SECTIONS = ['A', 'B'];

export const makeAttendanceKey = (date, subjectCode, studentId) =>
  `${date}__${subjectCode}__${studentId}`;

export const isCreditedStatus = (code) =>
  Boolean(ATTENDANCE_STATUSES[code]?.credited);

export const getStatusMeta = (code) =>
  ATTENDANCE_STATUSES[code] || ATTENDANCE_STATUSES.P;
