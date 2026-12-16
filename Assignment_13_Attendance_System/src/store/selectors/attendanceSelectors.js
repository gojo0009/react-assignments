import { createSelector } from '@reduxjs/toolkit';
import { selectAllStudents } from '../slices/studentsSlice';
import { selectAllSubjects } from '../slices/subjectsSlice';
import { selectFilters } from '../slices/filtersSlice';
import { isCreditedStatus } from '../../utils/attendanceConfig';

export const selectRecordsByKey = (state) => state.attendance.recordsByKey;

export const selectAllAttendanceRecords = createSelector([selectRecordsByKey], (recordsByKey) =>
  Object.values(recordsByKey).sort(
    (a, b) => b.date.localeCompare(a.date) || a.studentId.localeCompare(b.studentId)
  )
);

const calcPct = (attended, total) =>
  total > 0 ? Math.round((attended / total) * 1000) / 10 : 0;

const emptyBucket = () => ({ total: 0, P: 0, A: 0, L: 0, PL: 0, E: 0, attended: 0 });

const accumulate = (bucket, status) => {
  bucket.total += 1;
  if (bucket[status] !== undefined) bucket[status] += 1;
  if (isCreditedStatus(status)) bucket.attended += 1;
};

/**
 * Memoized selector filtering attendance logs by student, subject, semester, and date range
 * (plus monthly filter when reportMode === 'monthly' and no custom date bounds are set).
 */
export const selectFilteredAttendanceRecords = createSelector(
  [selectAllAttendanceRecords, selectAllStudents, selectFilters],
  (records, students, filters) => {
    const studentMap = new Map(students.map((s) => [s.id, s]));

    return records.filter((rec) => {
      const stu = studentMap.get(rec.studentId);
      if (filters.reportStudentId !== 'All' && rec.studentId !== filters.reportStudentId) {
        return false;
      }
      if (filters.reportSubject !== 'All' && rec.subjectCode !== filters.reportSubject) {
        return false;
      }
      if (
        filters.reportSemester !== 'All' &&
        (!stu || Number(stu.semester) !== Number(filters.reportSemester))
      ) {
        return false;
      }
      if (filters.reportStartDate && rec.date < filters.reportStartDate) {
        return false;
      }
      if (filters.reportEndDate && rec.date > filters.reportEndDate) {
        return false;
      }
      if (
        filters.reportMode === 'monthly' &&
        !filters.reportStartDate &&
        !filters.reportEndDate &&
        filters.reportMonth &&
        filters.reportMonth !== 'All' &&
        rec.date.slice(0, 7) !== filters.reportMonth
      ) {
        return false;
      }
      return true;
    });
  }
);

/**
 * Overall KPI metrics across all students & attendance logs:
 * Total Students, Present, Absent, Late, Placed (PL), Official (E), and overall attendance %.
 */
export const selectOverallKpis = createSelector(
  [selectAllStudents, selectAllAttendanceRecords],
  (students, records) => {
    const counts = emptyBucket();
    records.forEach((rec) => accumulate(counts, rec.status));

    // Also compute latest recorded session date counts for quick daily snapshot
    const latestDate = records[0]?.date || null;
    const latestCounts = emptyBucket();
    if (latestDate) {
      records
        .filter((r) => r.date === latestDate)
        .forEach((r) => accumulate(latestCounts, r.status));
    }

    return {
      totalStudents: students.length,
      totalRecords: counts.total,
      present: counts.P,
      absent: counts.A,
      late: counts.L,
      placed: counts.PL,
      official: counts.E,
      attended: counts.attended,
      overallPercentage: calcPct(counts.attended, counts.total),
      latestDate,
      latestSession: {
        ...latestCounts,
        percentage: calcPct(latestCounts.attended, latestCounts.total)
      }
    };
  }
);

/**
 * Memoized individual student attendance summaries & percentages.
 */
export const selectStudentAttendanceSummaries = createSelector(
  [selectAllStudents, selectFilteredAttendanceRecords, selectFilters],
  (students, filteredRecords, filters) => {
    const byStudent = new Map();
    filteredRecords.forEach((rec) => {
      if (!byStudent.has(rec.studentId)) {
        byStudent.set(rec.studentId, emptyBucket());
      }
      accumulate(byStudent.get(rec.studentId), rec.status);
    });

    return students
      .filter((s) => {
        if (filters.reportStudentId !== 'All' && s.id !== filters.reportStudentId) return false;
        if (
          filters.reportSemester !== 'All' &&
          Number(s.semester) !== Number(filters.reportSemester)
        ) {
          return false;
        }
        return true;
      })
      .map((student) => {
        const stats = byStudent.get(student.id) || emptyBucket();
        const percentage = calcPct(stats.attended, stats.total);
        return {
          student,
          ...stats,
          percentage,
          isBelowThreshold: stats.total > 0 && percentage < filters.threshold
        };
      })
      .sort((a, b) => a.percentage - b.percentage || a.student.id.localeCompare(b.student.id));
  }
);

/**
 * Memoized list of students falling below the configurable attendance threshold (default 45%).
 * Evaluated across ALL records so the executive dashboard alert is always accurate.
 */
export const selectBelowThresholdStudents = createSelector(
  [selectAllStudents, selectAllAttendanceRecords, selectFilters],
  (students, records, filters) => {
    const byStudent = new Map();
    records.forEach((rec) => {
      if (!byStudent.has(rec.studentId)) byStudent.set(rec.studentId, emptyBucket());
      accumulate(byStudent.get(rec.studentId), rec.status);
    });

    return students
      .map((student) => {
        const stats = byStudent.get(student.id) || emptyBucket();
        const percentage = calcPct(stats.attended, stats.total);
        return {
          student,
          ...stats,
          percentage,
          deficit: Math.max(0, Math.round((filters.threshold - percentage) * 10) / 10)
        };
      })
      .filter((item) => item.total > 0 && item.percentage < filters.threshold)
      .sort((a, b) => a.percentage - b.percentage);
  }
);

/**
 * Memoized attendance summary grouped by Subject.
 */
export const selectSubjectAttendanceSummaries = createSelector(
  [selectAllSubjects, selectFilteredAttendanceRecords],
  (subjects, filteredRecords) => {
    const bySubj = new Map();
    filteredRecords.forEach((rec) => {
      if (!bySubj.has(rec.subjectCode)) bySubj.set(rec.subjectCode, emptyBucket());
      accumulate(bySubj.get(rec.subjectCode), rec.status);
    });

    return subjects
      .map((subj) => {
        const stats = bySubj.get(subj.code) || emptyBucket();
        return {
          subject: subj,
          code: subj.code,
          name: subj.name,
          ...stats,
          percentage: calcPct(stats.attended, stats.total)
        };
      })
      .filter((item) => item.total > 0)
      .sort((a, b) => b.percentage - a.percentage);
  }
);

/**
 * Memoized Daily Attendance Summaries (chronological for Trend Chart & Daily Report table).
 */
export const selectDailyAttendanceSummaries = createSelector(
  [selectFilteredAttendanceRecords],
  (filteredRecords) => {
    const byDate = new Map();
    filteredRecords.forEach((rec) => {
      if (!byDate.has(rec.date)) byDate.set(rec.date, { date: rec.date, ...emptyBucket(), subjects: new Set() });
      const bucket = byDate.get(rec.date);
      accumulate(bucket, rec.status);
      bucket.subjects.add(rec.subjectCode);
    });

    return Array.from(byDate.values())
      .map((item) => ({
        date: item.date,
        total: item.total,
        P: item.P,
        A: item.A,
        L: item.L,
        PL: item.PL,
        E: item.E,
        attended: item.attended,
        subjectCount: item.subjects.size,
        percentage: calcPct(item.attended, item.total)
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }
);

/**
 * Memoized Monthly Attendance Summaries (for Monthly Report view).
 */
export const selectMonthlyAttendanceSummaries = createSelector(
  [selectAllAttendanceRecords, selectAllStudents, selectFilters],
  (records, students, filters) => {
    const studentMap = new Map(students.map((s) => [s.id, s]));
    const byMonth = new Map();

    records.forEach((rec) => {
      const stu = studentMap.get(rec.studentId);
      if (filters.reportStudentId !== 'All' && rec.studentId !== filters.reportStudentId) return;
      if (filters.reportSubject !== 'All' && rec.subjectCode !== filters.reportSubject) return;
      if (
        filters.reportSemester !== 'All' &&
        (!stu || Number(stu.semester) !== Number(filters.reportSemester))
      ) {
        return;
      }

      const monthKey = rec.date.slice(0, 7);
      if (!byMonth.has(monthKey)) {
        const [y, m] = monthKey.split('-').map(Number);
        const label = new Date(y, m - 1, 1).toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric'
        });
        byMonth.set(monthKey, {
          monthKey,
          monthLabel: label,
          ...emptyBucket(),
          days: new Set()
        });
      }
      const bucket = byMonth.get(monthKey);
      accumulate(bucket, rec.status);
      bucket.days.add(rec.date);
    });

    return Array.from(byMonth.values())
      .map((item) => ({
        monthKey: item.monthKey,
        monthLabel: item.monthLabel,
        activeDays: item.days.size,
        total: item.total,
        P: item.P,
        A: item.A,
        L: item.L,
        PL: item.PL,
        E: item.E,
        attended: item.attended,
        percentage: calcPct(item.attended, item.total)
      }))
      .sort((a, b) => b.monthKey.localeCompare(a.monthKey));
  }
);
