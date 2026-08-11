export type Role = 'admin' | 'principal' | 'hod' | 'teacher' | 'student';

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: Role;
  password?: string;
  mustChangePassword?: boolean;
  departmentId?: string;
  departmentName?: string;
  classId?: string;
  className?: string;
  registerNo?: string;
  avatar?: string;
  title?: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  hodName: string;
  studentCount: number;
  teacherCount: number;
  attendanceAvg: number; // e.g. 87
  curriculumAvg: number; // e.g. 81
  catAvg: number; // e.g. 76
  labAvg: number; // e.g. 84
  studentsAtRiskCount: number;
  delayedSubjectsCount: number;
}

export interface ClassEntity {
  id: string;
  code: string;
  name: string; // e.g. "CSE-A"
  departmentId: string;
  year: number; // 3
  semester: number; // 5
  studentCount: number;
  advisorName: string;
}

export interface Subject {
  id: string;
  code: string; // "CS501"
  name: string; // "Database Management Systems"
  departmentId: string;
  semester: number;
  teacherId: string;
  teacherName: string;
  classId: string;
  type: 'theory' | 'lab';
  totalUnits: number;
  totalTopics: number;
  completedTopics: number;
  status: 'on_track' | 'delayed' | 'ahead';
  syllabusStatus?: 'draft' | 'pending_approval' | 'approved' | 'rejected';
  syllabusRemarks?: string;
}

export interface Topic {
  id: string;
  subjectId: string;
  unitNumber: number;
  unitName: string;
  title: string;
  plannedHours: number;
  status: 'completed' | 'in_progress' | 'pending';
  completedDate?: string;
}

export interface AttendanceRecord {
  studentId: string;
  studentName: string;
  registerNo: string;
  status: 'present' | 'absent' | 'late';
  remarks?: string;
}

export interface AcademicSession {
  id: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  classId: string;
  className: string;
  teacherId: string;
  teacherName: string;
  date: string;
  timeSlot: string;
  sessionType: 'theory' | 'lab' | 'cat';
  unitName?: string;
  topicId?: string;
  topicName?: string;
  topicStatus?: 'completed' | 'in_progress';
  notesText?: string;
  notesLink?: string;
  attendanceRecords: AttendanceRecord[];
  presentCount: number;
  absentCount: number;
  totalStudents: number;
  activityId?: string;
}

export interface NotesItem {
  id: string;
  subjectId: string;
  subjectName: string;
  topicName: string;
  unitName: string;
  teacherName: string;
  date: string;
  content: string;
  resourcesUrl?: string;
  tags: string[];
}

export interface Activity {
  id: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  classId: string;
  title: string;
  type: 'assignment' | 'quiz' | 'presentation' | 'project';
  dueDate: string;
  totalMarks: number;
  description: string;
  submissionsCount: number;
  totalStudents: number;
  gformUrl?: string;
}

export interface ActivitySubmission {
  id: string;
  activityId: string;
  studentId: string;
  studentName: string;
  registerNo: string;
  submittedAt?: string;
  status: 'submitted' | 'evaluated' | 'pending';
  content?: string;
  fileAttachment?: string;
  score?: number;
  feedback?: string;
}

export interface Assessment {
  id: string;
  subjectId: string;
  subjectName: string;
  classId: string;
  className: string;
  title: string; // e.g. "CAT 1", "CAT 2", "Model Exam"
  maxMarks: number;
  date: string;
  averageScore?: number;
  passedCount?: number;
}

export interface AssessmentMark {
  id: string;
  assessmentId: string;
  studentId: string;
  studentName: string;
  registerNo: string;
  marksObtained: number;
  maxMarks: number;
  percentage: number;
  grade: string;
}

export interface LabSession {
  id: string;
  subjectId: string;
  subjectName: string;
  classId: string;
  experimentNo: number;
  experimentTitle: string;
  date: string;
  completedCount: number;
  totalStudents: number;
  avgPracticalScore: number;
}

export interface LabRecord {
  id: string;
  labSessionId: string;
  studentId: string;
  studentName: string;
  registerNo: string;
  attendanceStatus: 'present' | 'absent';
  completionStatus: 'completed' | 'partial' | 'pending';
  practicalScore: number; // e.g. out of 20
  observationNotes?: string;
}

export interface WeeklyAttendanceTrend {
  week: string; // "Week 1", "Week 2", ...
  percentage: number;
  presentDays: number;
  totalDays: number;
}

export interface StudentProfile {
  id: string;
  registerNo: string;
  name: string;
  email: string;
  departmentId: string;
  departmentName: string;
  classId: string;
  className: string;
  overallAttendance: number;
  weeklyAttendance: WeeklyAttendanceTrend[];
  curriculumProgress: number; // %
  catAverage: number; // %
  labPerformance: number; // %
  assignmentCompletionRate: number; // %
  riskLevel: 'low' | 'moderate' | 'high';
  riskReason?: string;
  trendSummary: string;
  insights: string[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userName: string;
  userRole: Role;
  action: string;
  entity: string;
  details: string;
  oldValue?: string;
  newValue?: string;
}

export interface SystemStats {
  totalStudents: number;
  totalTeachers: number;
  totalHods: number;
  totalDepartments: number;
  totalClasses: number;
  totalSubjects: number;
  overallAttendance: number;
  curriculumCompletionAvg: number;
  catAvgScore: number;
  labAvgScore: number;
  pendingAttendanceSubmissionsCount: number;
}

export interface BatchYearConfig {
  yearLevel: number; // 1, 2, 3, 4
  yearLabel: string; // "1st Year", "2nd Year", "3rd Year", "4th Year (Final Year)"
  batchName: string; // "Batch 2026-2030", "Batch 2025-2029", "Batch 2024-2028", "Batch 2023-2027"
  activeSemester: string; // "Semester 1", "Semester 3", "Semester 5", "Semester 7"
  activeClassesCount: number;
  enrolledStudentsCount: number;
}

export interface AcademicCalendar {
  academicYear: string;
  termType: 'Odd Semester' | 'Even Semester';
  currentSemester: string;
  startDate: string;
  endDate: string;
  workingDays: number;
  holidaysCount: number;
  examPeriod: string;
  sessionStatus: 'Active' | 'Closed' | 'Upcoming';
  batchConfigs: BatchYearConfig[];
}

