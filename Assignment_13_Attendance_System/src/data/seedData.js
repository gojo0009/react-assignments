import { makeAttendanceKey } from '../utils/attendanceConfig';

const pad = (n) => String(n).padStart(2, '0');

export const daysAgoStr = (daysAgo) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const getTodayStr = () => daysAgoStr(0);

export const getCurrentMonthKey = () => getTodayStr().slice(0, 7);

export const INITIAL_SUBJECTS = [
  { code: 'CS501', name: 'React & Frontend Engineering', department: 'BCA', semester: 5, credits: 4 },
  { code: 'CS502', name: 'Database Management Systems', department: 'BCA', semester: 5, credits: 4 },
  { code: 'CS503', name: 'Operating Systems', department: 'Computer Science', semester: 5, credits: 4 },
  { code: 'DS501', name: 'Machine Learning Foundations', department: 'Data Science', semester: 5, credits: 4 },
  { code: 'IT301', name: 'Data Structures & Algorithms', department: 'Information Technology', semester: 3, credits: 4 },
  { code: 'BC504', name: 'Software Engineering', department: 'BCA', semester: 5, credits: 3 }
];

export const INITIAL_STUDENTS = [
  { id: 'STU-2401', name: 'Aniruddha Kar', department: 'BCA', semester: 5, section: 'A', email: 'aniruddha.kar@tiu.edu' },
  { id: 'STU-2402', name: 'Aarav Chatterjee', department: 'BCA', semester: 5, section: 'A', email: 'aarav.chatterjee@tiu.edu' },
  { id: 'STU-2403', name: 'Diya Mukherjee', department: 'BCA', semester: 5, section: 'A', email: 'diya.mukherjee@tiu.edu' },
  { id: 'STU-2404', name: 'Rohan Sen', department: 'BCA', semester: 5, section: 'A', email: 'rohan.sen@tiu.edu' },
  { id: 'STU-2405', name: 'Sneha Roy', department: 'BCA', semester: 5, section: 'A', email: 'sneha.roy@tiu.edu' },
  { id: 'STU-2406', name: 'Vikram Das', department: 'BCA', semester: 5, section: 'A', email: 'vikram.das@tiu.edu' },
  { id: 'STU-2407', name: 'Priya Banerjee', department: 'BCA', semester: 5, section: 'B', email: 'priya.banerjee@tiu.edu' },
  { id: 'STU-2408', name: 'Kabir Ghosh', department: 'BCA', semester: 5, section: 'B', email: 'kabir.ghosh@tiu.edu' },
  { id: 'STU-2409', name: 'Meera Nair', department: 'BCA', semester: 5, section: 'B', email: 'meera.nair@tiu.edu' },
  { id: 'STU-2410', name: 'Ishaan Verma', department: 'Computer Science', semester: 5, section: 'A', email: 'ishaan.verma@tiu.edu' },
  { id: 'STU-2411', name: 'Ananya Bose', department: 'Computer Science', semester: 5, section: 'A', email: 'ananya.bose@tiu.edu' },
  { id: 'STU-2412', name: 'Devika Sharma', department: 'Data Science', semester: 5, section: 'A', email: 'devika.sharma@tiu.edu' },
  { id: 'STU-2413', name: 'Siddharth Paul', department: 'Data Science', semester: 5, section: 'A', email: 'siddharth.paul@tiu.edu' },
  { id: 'STU-2414', name: 'Riya Dutta', department: 'Information Technology', semester: 3, section: 'A', email: 'riya.dutta@tiu.edu' },
  { id: 'STU-2415', name: 'Arjun Mitra', department: 'Information Technology', semester: 3, section: 'A', email: 'arjun.mitra@tiu.edu' },
  { id: 'STU-2416', name: 'Tanvi Kapoor', department: 'Information Technology', semester: 3, section: 'A', email: 'tanvi.kapoor@tiu.edu' }
];

/**
 * Generates realistic attendance records across multiple dates and subjects
 * including Present (P), Absent (A), Late (L), Internship Placed (PL), and Official Engagement (E),
 * with deliberate <45% attendance examples so the Low-Attendance Alert works immediately.
 */
export const generateInitialAttendanceRecords = () => {
  const recordsByKey = {};

  const put = (daysAgo, subjectCode, studentId, status, note = '') => {
    const date = daysAgoStr(daysAgo);
    const key = makeAttendanceKey(date, subjectCode, studentId);
    recordsByKey[key] = {
      key,
      date,
      subjectCode,
      studentId,
      status,
      note,
      updatedAt: new Date().toISOString()
    };
  };

  // Semester 5 Section A (BCA) — 6 class sessions across CS501, CS502, BC504
  const sem5ASessions = [
    { d: 0, subj: 'CS501' },
    { d: 1, subj: 'CS502' },
    { d: 3, subj: 'CS501' },
    { d: 5, subj: 'BC504' },
    { d: 8, subj: 'CS502' },
    { d: 12, subj: 'CS501' },
    { d: 18, subj: 'CS502' },
    { d: 24, subj: 'BC504' }
  ];

  // Tailored attendance profiles for Sem 5 Sec A students
  const profiles5A = {
    'STU-2401': ['P', 'P', 'P', 'E', 'P', 'P', 'P', 'P'],  // 100% (with Official Engagement)
    'STU-2402': ['P', 'L', 'P', 'P', 'A', 'P', 'P', 'P'],  // 88% (with Late)
    'STU-2403': ['PL', 'PL', 'PL', 'PL', 'P', 'P', 'P', 'P'], // 100% (Internship Placed)
    'STU-2404': ['A', 'A', 'P', 'A', 'A', 'P', 'A', 'A'],  // 25% -> Below 45% alert!
    'STU-2405': ['P', 'P', 'L', 'A', 'P', 'E', 'P', 'P'],  // 88%
    'STU-2406': ['A', 'A', 'A', 'P', 'A', 'L', 'A', 'P']   // 38% -> Below 45% alert!
  };

  sem5ASessions.forEach((sess, idx) => {
    Object.entries(profiles5A).forEach(([studentId, arr]) => {
      put(sess.d, sess.subj, studentId, arr[idx]);
    });
  });

  // Semester 5 Section B (BCA)
  const sem5BSessions = [
    { d: 0, subj: 'CS501' },
    { d: 2, subj: 'CS502' },
    { d: 6, subj: 'CS501' },
    { d: 14, subj: 'BC504' },
    { d: 22, subj: 'CS502' }
  ];
  const profiles5B = {
    'STU-2407': ['P', 'P', 'P', 'P', 'L'], // 100%
    'STU-2408': ['A', 'A', 'P', 'A', 'P'], // 40% -> Below 45% alert!
    'STU-2409': ['P', 'E', 'P', 'P', 'P']  // 100%
  };
  sem5BSessions.forEach((sess, idx) => {
    Object.entries(profiles5B).forEach(([studentId, arr]) => {
      put(sess.d, sess.subj, studentId, arr[idx]);
    });
  });

  // CS Sem 5 Sec A & DS Sem 5 Sec A
  const otherSem5 = [
    { d: 1, subj: 'CS503', id: 'STU-2410', st: 'P' },
    { d: 4, subj: 'CS503', id: 'STU-2410', st: 'P' },
    { d: 9, subj: 'CS503', id: 'STU-2410', st: 'L' },
    { d: 1, subj: 'CS503', id: 'STU-2411', st: 'PL' },
    { d: 4, subj: 'CS503', id: 'STU-2411', st: 'PL' },
    { d: 9, subj: 'CS503', id: 'STU-2411', st: 'P' },
    { d: 2, subj: 'DS501', id: 'STU-2412', st: 'P' },
    { d: 7, subj: 'DS501', id: 'STU-2412', st: 'E' },
    { d: 15, subj: 'DS501', id: 'STU-2412', st: 'P' },
    { d: 2, subj: 'DS501', id: 'STU-2413', st: 'A' },
    { d: 7, subj: 'DS501', id: 'STU-2413', st: 'P' },
    { d: 15, subj: 'DS501', id: 'STU-2413', st: 'A' } // 33% -> Below 45% alert!
  ];
  otherSem5.forEach((r) => put(r.d, r.subj, r.id, r.st));

  // IT Sem 3 Sec A
  const sem3Sessions = [
    { d: 0, subj: 'IT301' },
    { d: 3, subj: 'IT301' },
    { d: 10, subj: 'IT301' },
    { d: 20, subj: 'IT301' }
  ];
  const profiles3A = {
    'STU-2414': ['P', 'P', 'P', 'P'],
    'STU-2415': ['P', 'L', 'A', 'P'],
    'STU-2416': ['P', 'E', 'P', 'A']
  };
  sem3Sessions.forEach((sess, idx) => {
    Object.entries(profiles3A).forEach(([studentId, arr]) => {
      put(sess.d, sess.subj, studentId, arr[idx]);
    });
  });

  return recordsByKey;
};
