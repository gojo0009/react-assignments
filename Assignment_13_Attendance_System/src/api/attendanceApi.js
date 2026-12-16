import { INITIAL_STUDENTS } from '../data/seedData';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Simulated async API for fetching student roster.
 */
export const fetchStudentsApi = async ({ simulateFailure = false, delayMs = 450 } = {}) => {
  await wait(delayMs);
  if (simulateFailure) {
    throw new Error('Attendance roster API unavailable (503 Service Unavailable). Please retry.');
  }
  return INITIAL_STUDENTS.map((s) => ({ ...s }));
};

/**
 * Simulated async API for persisting a marked class attendance sheet.
 */
export const saveClassAttendanceApi = async ({
  date,
  subjectCode,
  entries,
  simulateFailure = false,
  delayMs = 400
}) => {
  await wait(delayMs);

  if (simulateFailure) {
    throw new Error('Failed to sync attendance sheet with server (Network Timeout).');
  }

  if (!date || !subjectCode) {
    throw new Error('Both date and subject are required to save attendance.');
  }

  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error('No students selected to save attendance for.');
  }

  return {
    date,
    subjectCode,
    entries,
    savedAt: new Date().toISOString()
  };
};
