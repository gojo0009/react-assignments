import { getStatusMeta } from './attendanceConfig';

const escapeCell = (val) => {
  if (val === null || val === undefined) return '';
  let str = String(val);
  if (/^[=+\-@\t\r]/.test(str) && isNaN(Number(str))) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const downloadCSV = (headers, rows, filenamePrefix) => {
  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(','))
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenamePrefix}-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const exportStudentSummaryCSV = (summaries, threshold = 45) => {
  const headers = [
    'Student ID',
    'Name',
    'Department',
    'Semester',
    'Section',
    'Email',
    'Total Classes',
    'Present (P)',
    'Absent (A)',
    'Late (L)',
    'Internship Placed (PL)',
    'Official Engagement (E)',
    'Attendance %',
    `Status (Threshold ${threshold}%)`
  ];
  const rows = summaries.map((item) => [
    item.student.id,
    item.student.name,
    item.student.department,
    item.student.semester,
    item.student.section,
    item.student.email,
    item.total,
    item.P,
    item.A,
    item.L,
    item.PL,
    item.E,
    `${item.percentage}%`,
    item.isBelowThreshold ? 'BELOW THRESHOLD' : 'Good Standing'
  ]);
  downloadCSV(headers, rows, 'attendflow-student-summary');
};

export const exportDetailedAttendanceCSV = (records, students, subjects) => {
  const stuMap = new Map(students.map((s) => [s.id, s]));
  const subjMap = new Map(subjects.map((s) => [s.code, s]));

  const headers = [
    'Date',
    'Subject Code',
    'Subject Name',
    'Student ID',
    'Student Name',
    'Department',
    'Semester',
    'Section',
    'Status Code',
    'Status Label',
    'Note'
  ];
  const rows = records.map((rec) => {
    const stu = stuMap.get(rec.studentId);
    const subj = subjMap.get(rec.subjectCode);
    const meta = getStatusMeta(rec.status);
    return [
      rec.date,
      rec.subjectCode,
      subj?.name || rec.subjectCode,
      rec.studentId,
      stu?.name || rec.studentId,
      stu?.department || '',
      stu?.semester || '',
      stu?.section || '',
      rec.status,
      meta.label,
      rec.note || ''
    ];
  });
  downloadCSV(headers, rows, 'attendflow-detailed-records');
};

export const exportPeriodReportCSV = (rowsData, mode = 'daily') => {
  const headers = [
    mode === 'monthly' ? 'Month' : 'Date',
    'Total Marks',
    'Present (P)',
    'Absent (A)',
    'Late (L)',
    'Internship Placed (PL)',
    'Official Engagement (E)',
    'Attendance %'
  ];
  const rows = rowsData.map((r) => [
    mode === 'monthly' ? r.monthLabel : r.date,
    r.total,
    r.P,
    r.A,
    r.L,
    r.PL,
    r.E,
    `${r.percentage}%`
  ]);
  downloadCSV(headers, rows, `attendflow-${mode}-report`);
};
