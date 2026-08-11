import {
  User,
  Department,
  ClassEntity,
  Subject,
  Topic,
  AcademicSession,
  NotesItem,
  Activity,
  ActivitySubmission,
  Assessment,
  AssessmentMark,
  LabSession,
  LabRecord,
  StudentProfile,
  AuditLog,
  SystemStats
} from './types';

export const INITIAL_USERS: User[] = [
  {
    id: 'admin-1',
    username: 'admin',
    password: 'admin123',
    mustChangePassword: false,
    name: 'Sarah Jenkins',
    email: 'admin@institution.edu',
    role: 'admin',
    title: 'System Administrator',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'principal-1',
    username: 'principal',
    password: 'principal123',
    mustChangePassword: false,
    name: 'Dr. V. Kapoor',
    email: 'principal@institution.edu',
    role: 'principal',
    title: 'Principal & Academic Director',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'hod-1',
    username: 'hod_cse',
    password: 'hod123',
    mustChangePassword: false,
    name: 'Dr. R. Ramanathan',
    email: 'hod.cse@institution.edu',
    role: 'hod',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    title: 'Head of Department - CSE',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'teacher-1',
    username: 'teacher_raj',
    password: 'teacher123',
    mustChangePassword: false,
    name: 'Prof. Raj Kumar',
    email: 'raj.kumar@institution.edu',
    role: 'teacher',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    classId: 'class-cse-a',
    className: 'CSE-A (3rd Year, Sem 5)',
    title: 'Associate Professor - CSE',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'student-1',
    username: 'student_arun',
    password: 'student123',
    mustChangePassword: false,
    name: 'Arun Kumar',
    email: 'arun.k@student.institution.edu',
    role: 'student',
    registerNo: '312421104012',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    classId: 'class-cse-a',
    className: 'CSE-A',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'student-2',
    username: 'student_priya',
    password: 'priya123',
    mustChangePassword: true,
    name: 'Priya Sundaram',
    email: 'priya.s@student.institution.edu',
    role: 'student',
    registerNo: '312421104045',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    classId: 'class-cse-a',
    className: 'CSE-A',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'student-3',
    username: 'student_karthik',
    password: 'karthik123',
    mustChangePassword: true,
    name: 'Karthik V.',
    email: 'karthik.v@student.institution.edu',
    role: 'student',
    registerNo: '312421104028',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    classId: 'class-cse-a',
    className: 'CSE-A',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'student-4',
    username: 'student_rahul',
    password: 'rahul123',
    mustChangePassword: true,
    name: 'Rahul Mohan',
    email: 'rahul.m@student.institution.edu',
    role: 'student',
    registerNo: '312421104052',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    classId: 'class-cse-a',
    className: 'CSE-A',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'student-5',
    username: 'student_vijay',
    password: 'vijay123',
    mustChangePassword: true,
    name: 'Vijay Krishnan',
    email: 'vijay.k@student.institution.edu',
    role: 'student',
    registerNo: '312421104064',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    classId: 'class-cse-a',
    className: 'CSE-A',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
  }
];

export const INITIAL_DEPARTMENTS: Department[] = [
  {
    id: 'dept-cse',
    code: 'CSE',
    name: 'Computer Science & Engineering',
    hodName: 'Dr. R. Ramanathan',
    studentCount: 620,
    teacherCount: 38,
    attendanceAvg: 87,
    curriculumAvg: 81,
    catAvg: 76,
    labAvg: 84,
    studentsAtRiskCount: 18,
    delayedSubjectsCount: 3,
  },
  {
    id: 'dept-ece',
    code: 'ECE',
    name: 'Electronics & Communication Eng.',
    hodName: 'Dr. Meena Swaminathan',
    studentCount: 580,
    teacherCount: 34,
    attendanceAvg: 89,
    curriculumAvg: 85,
    catAvg: 79,
    labAvg: 88,
    studentsAtRiskCount: 11,
    delayedSubjectsCount: 1,
  },
  {
    id: 'dept-mech',
    code: 'MECH',
    name: 'Mechanical Engineering',
    hodName: 'Dr. S. Pattabiraman',
    studentCount: 650,
    teacherCount: 40,
    attendanceAvg: 91,
    curriculumAvg: 88,
    catAvg: 82,
    labAvg: 89,
    studentsAtRiskCount: 8,
    delayedSubjectsCount: 0,
  },
  {
    id: 'dept-civil',
    code: 'CIVIL',
    name: 'Civil Engineering',
    hodName: 'Dr. Ananthakrishnan',
    studentCount: 600,
    teacherCount: 33,
    attendanceAvg: 84,
    curriculumAvg: 78,
    catAvg: 72,
    labAvg: 80,
    studentsAtRiskCount: 22,
    delayedSubjectsCount: 4,
  }
];

export const INITIAL_CLASSES: ClassEntity[] = [
  {
    id: 'class-cse-a',
    code: 'CSE-A-3Y',
    name: 'CSE-A',
    departmentId: 'dept-cse',
    year: 3,
    semester: 5,
    studentCount: 40,
    advisorName: 'Prof. Raj Kumar',
  },
  {
    id: 'class-cse-b',
    code: 'CSE-B-3Y',
    name: 'CSE-B',
    departmentId: 'dept-cse',
    year: 3,
    semester: 5,
    studentCount: 42,
    advisorName: 'Prof. Anitha S.',
  },
  {
    id: 'class-ece-a',
    code: 'ECE-A-3Y',
    name: 'ECE-A',
    departmentId: 'dept-ece',
    year: 3,
    semester: 5,
    studentCount: 45,
    advisorName: 'Dr. Meena S.',
  }
];

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'subj-dbms',
    code: 'CS501',
    name: 'Database Management Systems',
    departmentId: 'dept-cse',
    semester: 5,
    teacherId: 'teacher-1',
    teacherName: 'Prof. Raj Kumar',
    classId: 'class-cse-a',
    type: 'theory',
    totalUnits: 5,
    totalTopics: 25,
    completedTopics: 20,
    status: 'on_track',
    syllabusStatus: 'approved',
  },
  {
    id: 'subj-dblab',
    code: 'CS502L',
    name: 'Database & Data Structures Lab',
    departmentId: 'dept-cse',
    semester: 5,
    teacherId: 'teacher-1',
    teacherName: 'Prof. Raj Kumar',
    classId: 'class-cse-a',
    type: 'lab',
    totalUnits: 1,
    totalTopics: 12,
    completedTopics: 10,
    status: 'on_track',
    syllabusStatus: 'approved',
  },
  {
    id: 'subj-maths',
    code: 'MA501',
    name: 'Discrete Mathematics',
    departmentId: 'dept-cse',
    semester: 5,
    teacherId: 'teacher-2',
    teacherName: 'Dr. G. Gupta',
    classId: 'class-cse-a',
    type: 'theory',
    totalUnits: 5,
    totalTopics: 24,
    completedTopics: 14,
    status: 'delayed',
    syllabusStatus: 'approved',
  },
  {
    id: 'subj-cn',
    code: 'CS503',
    name: 'Computer Networks',
    departmentId: 'dept-cse',
    semester: 5,
    teacherId: 'teacher-3',
    teacherName: 'Prof. Anitha S.',
    classId: 'class-cse-a',
    type: 'theory',
    totalUnits: 5,
    totalTopics: 22,
    completedTopics: 18,
    status: 'on_track',
    syllabusStatus: 'approved',
  }
];

export const INITIAL_TOPICS: Topic[] = [
  {
    id: 'top-1',
    subjectId: 'subj-dbms',
    unitNumber: 1,
    unitName: 'Unit 1: Relational Model & ER',
    title: 'Entity Relationship Diagrams & Cardinality',
    plannedHours: 3,
    status: 'completed',
    completedDate: '2026-07-20',
  },
  {
    id: 'top-2',
    subjectId: 'subj-dbms',
    unitNumber: 2,
    unitName: 'Unit 2: Relational Schema & Normalization',
    title: 'Functional Dependencies & 1NF, 2NF, 3NF',
    plannedHours: 4,
    status: 'completed',
    completedDate: '2026-08-05',
  },
  {
    id: 'top-3',
    subjectId: 'subj-dbms',
    unitNumber: 2,
    unitName: 'Unit 2: Relational Schema & Normalization',
    title: 'Boyce-Codd Normal Form (BCNF) & Decomposition',
    plannedHours: 3,
    status: 'in_progress',
  },
  {
    id: 'top-4',
    subjectId: 'subj-dbms',
    unitNumber: 3,
    unitName: 'Unit 3: SQL & Indexing',
    title: 'Complex SQL Joins & Subqueries',
    plannedHours: 4,
    status: 'completed',
    completedDate: '2026-08-09',
  },
  {
    id: 'top-5',
    subjectId: 'subj-dbms',
    unitNumber: 3,
    unitName: 'Unit 3: SQL & Indexing',
    title: 'B-Tree & B+ Tree Indexing Strategies',
    plannedHours: 3,
    status: 'pending',
  }
];

export const INITIAL_SESSIONS: AcademicSession[] = [
  {
    id: 'sess-101',
    subjectId: 'subj-dbms',
    subjectCode: 'CS501',
    subjectName: 'Database Management Systems',
    classId: 'class-cse-a',
    className: 'CSE-A',
    teacherId: 'teacher-1',
    teacherName: 'Prof. Raj Kumar',
    date: '2026-08-10',
    timeSlot: '09:00 AM - 10:00 AM',
    sessionType: 'theory',
    unitName: 'Unit 2: Relational Schema & Normalization',
    topicId: 'top-2',
    topicName: 'Normalization (1NF, 2NF, 3NF & Functional Dependencies)',
    topicStatus: 'completed',
    notesText: 'Discussed lossy vs lossless decomposition, prime attributes, and dependency preservation algorithms.',
    notesLink: 'https://cdn.institution.edu/notes/cs501_normalization.pdf',
    totalStudents: 40,
    presentCount: 38,
    absentCount: 2,
    attendanceRecords: [
      { studentId: 'student-1', studentName: 'Arun Kumar', registerNo: '312421104012', status: 'present' },
      { studentId: 'student-2', studentName: 'Priya Sundaram', registerNo: '312421104045', status: 'present' },
      { studentId: 'student-3', studentName: 'Karthik V.', registerNo: '312421104028', status: 'present' },
      { studentId: 'student-4', studentName: 'Rahul Mohan', registerNo: '312421104052', status: 'absent', remarks: 'Medical leave' },
      { studentId: 'student-5', studentName: 'Vijay Krishnan', registerNo: '312421104064', status: 'absent', remarks: 'Uninformed' }
    ]
  },
  {
    id: 'sess-102',
    subjectId: 'subj-dblab',
    subjectCode: 'CS502L',
    subjectName: 'Database & Data Structures Lab',
    classId: 'class-cse-a',
    className: 'CSE-A',
    teacherId: 'teacher-1',
    teacherName: 'Prof. Raj Kumar',
    date: '2026-08-10',
    timeSlot: '11:00 AM - 01:00 PM',
    sessionType: 'lab',
    unitName: 'Lab Practical',
    topicName: 'Experiment 5: SQL Triggers & Stored Procedures Execution',
    topicStatus: 'completed',
    notesText: 'Execution of AFTER INSERT triggers, PL/SQL blocks, and exception handlers.',
    totalStudents: 40,
    presentCount: 38,
    absentCount: 2,
    attendanceRecords: [
      { studentId: 'student-1', studentName: 'Arun Kumar', registerNo: '312421104012', status: 'present' },
      { studentId: 'student-2', studentName: 'Priya Sundaram', registerNo: '312421104045', status: 'present' },
      { studentId: 'student-3', studentName: 'Karthik V.', registerNo: '312421104028', status: 'present' },
      { studentId: 'student-4', studentName: 'Rahul Mohan', registerNo: '312421104052', status: 'absent' },
      { studentId: 'student-5', studentName: 'Vijay Krishnan', registerNo: '312421104064', status: 'absent' }
    ]
  }
];

export const INITIAL_NOTES: NotesItem[] = [
  {
    id: 'note-1',
    subjectId: 'subj-dbms',
    subjectName: 'Database Management Systems',
    unitName: 'Unit 2: Normalization',
    topicName: 'Normalization Principles & 3NF Decomposition',
    teacherName: 'Prof. Raj Kumar',
    date: '2026-08-10',
    content: `Key concepts covered:
• Functional Dependency (FD) Definition X → Y
• First Normal Form (1NF): Atomic attributes, no repeating groups.
• Second Normal Form (2NF): In 1NF and no partial dependency on candidate key.
• Third Normal Form (3NF): In 2NF and no transitive dependency X → Y → Z.
• Algorithm for 3NF Synthesis (Bernstein Algorithm).`,
    resourcesUrl: 'https://cdn.institution.edu/docs/DBMS_Unit2_Notes.pdf',
    tags: ['DBMS', 'Normalization', '3NF', 'Exam Prep']
  },
  {
    id: 'note-2',
    subjectId: 'subj-cn',
    subjectName: 'Computer Networks',
    unitName: 'Unit 3: Transport Layer',
    topicName: 'TCP Congestion Control & Sliding Window',
    teacherName: 'Prof. Anitha S.',
    date: '2026-08-08',
    content: `Summary:
• TCP Reno vs TCP Tahoe mechanisms
• Slow Start, Congestion Avoidance, Fast Retransmit, Fast Recovery
• Formula for Congestion Window size calculation.`,
    resourcesUrl: 'https://cdn.institution.edu/docs/CN_TransportLayer.pdf',
    tags: ['Networks', 'TCP', 'Congestion']
  }
];

export const INITIAL_ACTIVITIES: Activity[] = [
  {
    id: 'act-1',
    subjectId: 'subj-dbms',
    subjectName: 'Database Management Systems',
    teacherId: 'teacher-1',
    teacherName: 'Prof. Raj Kumar',
    classId: 'class-cse-a',
    title: 'Assignment 3: Normalization & Functional Dependencies Exercises',
    type: 'assignment',
    dueDate: '2026-08-12',
    totalMarks: 20,
    description: 'Solve the 5 schema decomposition problems provided in class. Show FD closure sets and minimal cover.',
    submissionsCount: 34,
    totalStudents: 40
  },
  {
    id: 'act-2',
    subjectId: 'subj-dbms',
    subjectName: 'Database Management Systems',
    teacherId: 'teacher-1',
    teacherName: 'Prof. Raj Kumar',
    classId: 'class-cse-a',
    title: 'Quiz 2: Relational Algebra & SQL Joins',
    type: 'quiz',
    dueDate: '2026-08-06',
    totalMarks: 10,
    description: 'Online quick assessment on Inner, Left Outer, Right Outer, and Full Outer Joins.',
    submissionsCount: 39,
    totalStudents: 40
  }
];

export const INITIAL_SUBMISSIONS: ActivitySubmission[] = [
  {
    id: 'sub-1',
    activityId: 'act-1',
    studentId: 'student-1',
    studentName: 'Arun Kumar',
    registerNo: '312421104012',
    submittedAt: '2026-08-09 18:30',
    status: 'submitted',
    content: 'Attached PDF solution for Assignment 3 with complete FD minimal cover steps.',
    fileAttachment: 'Arun_DBMS_Assignment3.pdf'
  },
  {
    id: 'sub-2',
    activityId: 'act-1',
    studentId: 'student-2',
    studentName: 'Priya Sundaram',
    registerNo: '312421104045',
    submittedAt: '2026-08-09 20:15',
    status: 'evaluated',
    content: 'Submitted solutions file.',
    fileAttachment: 'Priya_Assignment3.pdf',
    score: 19,
    feedback: 'Excellent work on BCNF decomposition step 4.'
  },
  {
    id: 'sub-3',
    activityId: 'act-1',
    studentId: 'student-5',
    studentName: 'Vijay Krishnan',
    registerNo: '312421104064',
    status: 'pending'
  }
];

export const INITIAL_ASSESSMENTS: Assessment[] = [
  {
    id: 'ass-1',
    subjectId: 'subj-dbms',
    subjectName: 'Database Management Systems',
    classId: 'class-cse-a',
    className: 'CSE-A',
    title: 'Continuous Assessment Test 1 (CAT 1)',
    maxMarks: 50,
    date: '2026-08-01',
    averageScore: 38.5,
    passedCount: 36
  },
  {
    id: 'ass-2',
    subjectId: 'subj-maths',
    subjectName: 'Discrete Mathematics',
    classId: 'class-cse-a',
    className: 'CSE-A',
    title: 'Continuous Assessment Test 1 (CAT 1)',
    maxMarks: 50,
    date: '2026-08-03',
    averageScore: 32.2,
    passedCount: 29
  }
];

export const INITIAL_ASSESSMENT_MARKS: AssessmentMark[] = [
  {
    id: 'mark-1',
    assessmentId: 'ass-1',
    studentId: 'student-1',
    studentName: 'Arun Kumar',
    registerNo: '312421104012',
    marksObtained: 42,
    maxMarks: 50,
    percentage: 84,
    grade: 'A'
  },
  {
    id: 'mark-2',
    assessmentId: 'ass-1',
    studentId: 'student-2',
    studentName: 'Priya Sundaram',
    registerNo: '312421104045',
    marksObtained: 47,
    maxMarks: 50,
    percentage: 94,
    grade: 'O'
  },
  {
    id: 'mark-3',
    assessmentId: 'ass-1',
    studentId: 'student-3',
    studentName: 'Karthik V.',
    registerNo: '312421104028',
    marksObtained: 44,
    maxMarks: 50,
    percentage: 88,
    grade: 'A+'
  },
  {
    id: 'mark-4',
    assessmentId: 'ass-1',
    studentId: 'student-4',
    studentName: 'Rahul Mohan',
    registerNo: '312421104052',
    marksObtained: 36,
    maxMarks: 50,
    percentage: 72,
    grade: 'B+'
  },
  {
    id: 'mark-5',
    assessmentId: 'ass-1',
    studentId: 'student-5',
    studentName: 'Vijay Krishnan',
    registerNo: '312421104064',
    marksObtained: 24,
    maxMarks: 50,
    percentage: 48,
    grade: 'U (Reappear)'
  }
];

export const INITIAL_LAB_SESSIONS: LabSession[] = [
  {
    id: 'labsess-1',
    subjectId: 'subj-dblab',
    subjectName: 'Database & Data Structures Lab',
    classId: 'class-cse-a',
    experimentNo: 4,
    experimentTitle: 'PL/SQL Cursor Programming & Subqueries Execution',
    date: '2026-08-03',
    completedCount: 38,
    totalStudents: 40,
    avgPracticalScore: 18.2
  },
  {
    id: 'labsess-2',
    subjectId: 'subj-dblab',
    subjectName: 'Database & Data Structures Lab',
    classId: 'class-cse-a',
    experimentNo: 5,
    experimentTitle: 'Triggers, Procedures & Functions Implementation',
    date: '2026-08-10',
    completedCount: 35,
    totalStudents: 40,
    avgPracticalScore: 17.5
  }
];

export const INITIAL_LAB_RECORDS: LabRecord[] = [
  {
    id: 'labrec-1',
    labSessionId: 'labsess-2',
    studentId: 'student-1',
    studentName: 'Arun Kumar',
    registerNo: '312421104012',
    attendanceStatus: 'present',
    completionStatus: 'completed',
    practicalScore: 18,
    observationNotes: 'Good execution of trigger syntax and exception handling.'
  },
  {
    id: 'labrec-2',
    labSessionId: 'labsess-2',
    studentId: 'student-2',
    studentName: 'Priya Sundaram',
    registerNo: '312421104045',
    attendanceStatus: 'present',
    completionStatus: 'completed',
    practicalScore: 20,
    observationNotes: 'Flawless logic and modular PL/SQL procedure design.'
  },
  {
    id: 'labrec-3',
    labSessionId: 'labsess-2',
    studentId: 'student-5',
    studentName: 'Vijay Krishnan',
    registerNo: '312421104064',
    attendanceStatus: 'absent',
    completionStatus: 'pending',
    practicalScore: 0,
    observationNotes: 'Absent during lab session. Needs makeup lab.'
  }
];

export const INITIAL_STUDENT_PROFILES: StudentProfile[] = [
  {
    id: 'student-1',
    registerNo: '312421104012',
    name: 'Arun Kumar',
    email: 'arun.k@student.institution.edu',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    classId: 'class-cse-a',
    className: 'CSE-A',
    overallAttendance: 86,
    weeklyAttendance: [
      { week: 'Week 1', percentage: 92, presentDays: 5, totalDays: 5 },
      { week: 'Week 2', percentage: 88, presentDays: 4, totalDays: 5 },
      { week: 'Week 3', percentage: 84, presentDays: 4, totalDays: 5 },
      { week: 'Week 4', percentage: 81, presentDays: 4, totalDays: 5 }
    ],
    curriculumProgress: 82,
    catAverage: 78,
    labPerformance: 91,
    assignmentCompletionRate: 95,
    riskLevel: 'moderate',
    riskReason: 'Attendance trend slightly declining over recent 4 weeks (92% → 81%).',
    trendSummary: 'Strong academic performance in Labs and CATs, but weekly attendance requires monitoring to avoid falling below the 75% threshold.',
    insights: [
      'Attendance dropped 11% over the past month (92% → 81%).',
      'Excellent Lab Practical Score (91%) with consistent Experiment completion.',
      'CAT 1 DBMS Score: 84% (42/50). CAT 1 Maths Score: 72% (36/50).',
      'Mathematics assignment due tomorrow.'
    ]
  },
  {
    id: 'student-2',
    registerNo: '312421104045',
    name: 'Priya Sundaram',
    email: 'priya.s@student.institution.edu',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    classId: 'class-cse-a',
    className: 'CSE-A',
    overallAttendance: 96,
    weeklyAttendance: [
      { week: 'Week 1', percentage: 100, presentDays: 5, totalDays: 5 },
      { week: 'Week 2', percentage: 95, presentDays: 5, totalDays: 5 },
      { week: 'Week 3', percentage: 95, presentDays: 5, totalDays: 5 },
      { week: 'Week 4', percentage: 95, presentDays: 5, totalDays: 5 }
    ],
    curriculumProgress: 90,
    catAverage: 94,
    labPerformance: 98,
    assignmentCompletionRate: 100,
    riskLevel: 'low',
    trendSummary: 'Top tier performer across all metrics. Consistently high attendance and exam scores.',
    insights: [
      'Maintain exemplary performance across Theory and Practical modules.',
      'CAT 1 DBMS score: 94% (47/50).'
    ]
  },
  {
    id: 'student-5',
    registerNo: '312421104064',
    name: 'Vijay Krishnan',
    email: 'vijay.k@student.institution.edu',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    classId: 'class-cse-a',
    className: 'CSE-A',
    overallAttendance: 68,
    weeklyAttendance: [
      { week: 'Week 1', percentage: 75, presentDays: 4, totalDays: 5 },
      { week: 'Week 2', percentage: 70, presentDays: 3, totalDays: 5 },
      { week: 'Week 3', percentage: 65, presentDays: 3, totalDays: 5 },
      { week: 'Week 4', percentage: 60, presentDays: 3, totalDays: 5 }
    ],
    curriculumProgress: 60,
    catAverage: 48,
    labPerformance: 52,
    assignmentCompletionRate: 40,
    riskLevel: 'high',
    riskReason: 'Critical risk: Attendance below 75% cutoff (68%) and CAT average 48%. Missed 2 consecutive Lab experiments.',
    trendSummary: 'Urgent intervention required. High absenteeism directly impacting assessment scores and lab work.',
    insights: [
      'Attendance is 68% (Below mandatory 75% institutional requirement).',
      'CAT 1 DBMS score: 48% (24/50 - Reappear required).',
      'Lab session missed on Aug 10, 2026. Makeup session required.'
    ]
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'audit-101',
    timestamp: '2026-08-10 10:05 AM',
    userName: 'Prof. Raj Kumar',
    userRole: 'teacher',
    action: 'Session Logged',
    entity: 'Academic Session CS501',
    details: 'Logged Theory session for DBMS topic Normalization (1NF, 2NF, 3NF). Attendance marked for 40 students.'
  },
  {
    id: 'audit-102',
    timestamp: '2026-08-10 10:12 AM',
    userName: 'Prof. Raj Kumar',
    userRole: 'teacher',
    action: 'Attendance Updated',
    entity: 'Student: Arun Kumar (312421104012)',
    details: 'Updated attendance status from Absent to Present (Verified late entry permission).',
    oldValue: 'Absent',
    newValue: 'Present'
  },
  {
    id: 'audit-103',
    timestamp: '2026-08-09 04:30 PM',
    userName: 'Prof. Raj Kumar',
    userRole: 'teacher',
    action: 'Notes Published',
    entity: 'Notes CS501',
    details: 'Uploaded lecture notes PDF for Normalization and Functional Dependencies.'
  },
  {
    id: 'audit-104',
    timestamp: '2026-08-08 11:00 AM',
    userName: 'Sarah Jenkins',
    userRole: 'admin',
    action: 'Subject Assigned',
    entity: 'Subject CS501',
    details: 'Assigned Prof. Raj Kumar as primary subject handle for CSE-A 5th Semester.'
  }
];

export const INITIAL_SYSTEM_STATS: SystemStats = {
  totalStudents: 2450,
  totalTeachers: 145,
  totalHods: 8,
  totalDepartments: 4,
  totalClasses: 62,
  totalSubjects: 180,
  overallAttendance: 88,
  curriculumCompletionAvg: 83,
  catAvgScore: 77,
  labAvgScore: 85,
  pendingAttendanceSubmissionsCount: 3
};
