/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Role,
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
  SystemStats,
  AcademicCalendar
} from './types';
import {
  INITIAL_USERS,
  INITIAL_DEPARTMENTS,
  INITIAL_CLASSES,
  INITIAL_SUBJECTS,
  INITIAL_TOPICS,
  INITIAL_SESSIONS,
  INITIAL_NOTES,
  INITIAL_ACTIVITIES,
  INITIAL_SUBMISSIONS,
  INITIAL_ASSESSMENTS,
  INITIAL_ASSESSMENT_MARKS,
  INITIAL_LAB_SESSIONS,
  INITIAL_LAB_RECORDS,
  INITIAL_STUDENT_PROFILES,
  INITIAL_AUDIT_LOGS,
  INITIAL_SYSTEM_STATS
} from './mockData';

// Intercept all outgoing API fetches to append Session Bearer Token automatically
const originalFetch = window.fetch;
window.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : (input instanceof URL ? input.toString() : (input && 'url' in input ? (input as any).url : ''));
  if (url.includes('/api/')) {
    const token = localStorage.getItem('auth_token');
    if (token) {
      init = init || {};
      init.headers = init.headers || {};
      if (init.headers instanceof Headers) {
        init.headers.set('Authorization', `Bearer ${token}`);
      } else if (Array.isArray(init.headers)) {
        init.headers.push(['Authorization', `Bearer ${token}`]);
      } else {
        (init.headers as any)['Authorization'] = `Bearer ${token}`;
      }
    }
  }
  return originalFetch(input, init);
};

import { Header } from './components/Header';
import { AdminDashboard } from './components/AdminDashboard';
import { PrincipalDashboard } from './components/PrincipalDashboard';
import { HODDashboard } from './components/HODDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentDashboard } from './components/StudentDashboard';

import { LogSessionModal } from './components/LogSessionModal';
import { EnterMarksModal } from './components/EnterMarksModal';
import { LabPerformanceModal } from './components/LabPerformanceModal';
import { NotesViewerModal } from './components/NotesViewerModal';
import { AuditLogModal } from './components/AuditLogModal';
import { StudentProfileModal } from './components/StudentProfileModal';
import { LoginScreen } from './components/LoginScreen';
import { ChangePasswordModal } from './components/ChangePasswordModal';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authenticatedUser, setAuthenticatedUser] = useState<User | null>(null);

  const [currentRole, setCurrentRole] = useState<Role>('teacher');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Password change modals
  const [isMandatoryPassChangeOpen, setIsMandatoryPassChangeOpen] = useState(false);
  const [isVoluntaryPassChangeOpen, setIsVoluntaryPassChangeOpen] = useState(false);

  // Main state
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [departments, setDepartments] = useState<Department[]>(INITIAL_DEPARTMENTS);
  const [classes, setClasses] = useState<ClassEntity[]>(INITIAL_CLASSES);
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [topics, setTopics] = useState<Topic[]>(INITIAL_TOPICS);
  const [sessions, setSessions] = useState<AcademicSession[]>(INITIAL_SESSIONS);
  const [notes, setNotes] = useState<NotesItem[]>(INITIAL_NOTES);
  const [activities, setActivities] = useState<Activity[]>(INITIAL_ACTIVITIES);
  const [submissions, setSubmissions] = useState<ActivitySubmission[]>(INITIAL_SUBMISSIONS);
  const [assessments, setAssessments] = useState<Assessment[]>(INITIAL_ASSESSMENTS);
  const [assessmentMarks, setAssessmentMarks] = useState<AssessmentMark[]>(INITIAL_ASSESSMENT_MARKS);
  const [labSessions, setLabSessions] = useState<LabSession[]>(INITIAL_LAB_SESSIONS);
  const [labRecords, setLabRecords] = useState<LabRecord[]>(INITIAL_LAB_RECORDS);
  const [studentProfiles, setStudentProfiles] = useState<StudentProfile[]>(INITIAL_STUDENT_PROFILES);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [stats, setStats] = useState<SystemStats>(INITIAL_SYSTEM_STATS);
  const [academicCalendar, setAcademicCalendar] = useState<AcademicCalendar>({
    academicYear: '2026–2027',
    termType: 'Odd Semester',
    currentSemester: 'Odd Term (Sem 1, 3, 5, 7)',
    startDate: '2026-07-01',
    endDate: '2026-11-30',
    workingDays: 110,
    holidaysCount: 14,
    examPeriod: 'Nov 15 - Nov 28, 2026',
    sessionStatus: 'Active',
    batchConfigs: [
      { yearLevel: 1, yearLabel: '1st Year', batchName: 'Batch 2026–2030', activeSemester: 'Semester 1', activeClassesCount: 8, enrolledStudentsCount: 640 },
      { yearLevel: 2, yearLabel: '2nd Year', batchName: 'Batch 2025–2029', activeSemester: 'Semester 3', activeClassesCount: 8, enrolledStudentsCount: 620 },
      { yearLevel: 3, yearLabel: '3rd Year', batchName: 'Batch 2024–2028', activeSemester: 'Semester 5', activeClassesCount: 8, enrolledStudentsCount: 600 },
      { yearLevel: 4, yearLabel: '4th Year (Final Year)', batchName: 'Batch 2023–2027', activeSemester: 'Semester 7', activeClassesCount: 8, enrolledStudentsCount: 590 }
    ]
  });

  // Modals state
  const [isLogSessionOpen, setIsLogSessionOpen] = useState(false);
  const [isEnterMarksOpen, setIsEnterMarksOpen] = useState(false);
  const [isLabPerformanceOpen, setIsLabPerformanceOpen] = useState(false);
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [prefilledNote, setPrefilledNote] = useState<{ subjectId?: string; unitName?: string; topicName?: string } | null>(null);
  const [isAuditLogsOpen, setIsAuditLogsOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const handleOpenNotesModal = (prefill?: { subjectId: string; unitName: string; topicName: string }) => {
    if (prefill) {
      setPrefilledNote(prefill);
    } else {
      setPrefilledNote(null);
    }
    setIsNotesModalOpen(true);
  };

  // Load initial data from Express backend API if available
  const fetchData = async () => {
    try {
      const res = await fetch('/api/initial-data');
      if (res.ok) {
        const data = await res.json();
        if (data.users) setUsers(data.users);
        if (data.departments) setDepartments(data.departments);
        if (data.classes) setClasses(data.classes);
        if (data.subjects) setSubjects(data.subjects);
        if (data.topics) setTopics(data.topics);
        if (data.sessions) setSessions(data.sessions);
        if (data.notes) setNotes(data.notes);
        if (data.activities) setActivities(data.activities);
        if (data.submissions) setSubmissions(data.submissions);
        if (data.assessments) setAssessments(data.assessments);
        if (data.assessmentMarks) setAssessmentMarks(data.assessmentMarks);
        if (data.labSessions) setLabSessions(data.labSessions);
        if (data.labRecords) setLabRecords(data.labRecords);
        if (data.studentProfiles) setStudentProfiles(data.studentProfiles);
        if (data.auditLogs) setAuditLogs(data.auditLogs);
        if (data.stats) setStats(data.stats);
        if (data.academicCalendar) setAcademicCalendar(data.academicCalendar);
      }
    } catch (e) {
      console.warn('Using client-side state store:', e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    
    let timeoutId: number;

    const resetTimer = () => {
      window.clearTimeout(timeoutId);
      // 30 minutes = 1800000 ms
      timeoutId = window.setTimeout(() => {
        handleSignOut();
        alert('Your session has expired due to inactivity. Please login again.');
      }, 1800000);
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(name => window.addEventListener(name, resetTimer));
    resetTimer();

    return () => {
      window.clearTimeout(timeoutId);
      events.forEach(name => window.removeEventListener(name, resetTimer));
    };
  }, [isAuthenticated]);

  const handleUpdateAcademicCalendar = async (calData: Partial<AcademicCalendar>) => {
    setAcademicCalendar((prev) => ({ ...prev, ...calData }));
    try {
      await fetch('/api/academic-calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...calData, adminName: currentUser.name })
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Compute Live Dynamic Real-Time Metrics across all state variables
  const liveTotalStudents = users.filter((u) => u.role === 'student').length;
  const liveTotalTeachers = users.filter((u) => u.role === 'teacher').length;
  const liveTotalHods = users.filter((u) => u.role === 'hod').length;
  const liveTotalDepartments = departments.length;
  const liveTotalClasses = classes.length;
  const liveTotalSubjects = subjects.length;

  let totalPresentSum = 0;
  let totalEnrolledSum = 0;
  sessions.forEach((s) => {
    totalPresentSum += s.presentCount || 0;
    totalEnrolledSum += s.totalStudents || 0;
  });
  const liveOverallAttendance = totalEnrolledSum > 0 ? Math.round((totalPresentSum / totalEnrolledSum) * 100) : 88;

  let totalTopicsPlanned = 0;
  let totalTopicsDone = 0;
  subjects.forEach((s) => {
    totalTopicsPlanned += s.totalTopics || 0;
    totalTopicsDone += s.completedTopics || 0;
  });
  const liveCurriculumAvg = totalTopicsPlanned > 0 ? Math.round((totalTopicsDone / totalTopicsPlanned) * 100) : 83;

  const catScoreTotal = assessmentMarks.reduce((acc, m) => acc + (m.percentage || 0), 0);
  const liveCatAvg = assessmentMarks.length > 0 ? Math.round(catScoreTotal / assessmentMarks.length) : 77;

  const labScoreTotal = labSessions.reduce((acc, l) => acc + (l.avgPracticalScore || 0), 0);
  const liveLabAvg = labSessions.length > 0 ? Math.round((labScoreTotal / labSessions.length) * 5) : 85;

  const liveStats: SystemStats = {
    totalStudents: liveTotalStudents || stats.totalStudents,
    totalTeachers: liveTotalTeachers || stats.totalTeachers,
    totalHods: liveTotalHods || stats.totalHods,
    totalDepartments: liveTotalDepartments,
    totalClasses: liveTotalClasses,
    totalSubjects: liveTotalSubjects,
    overallAttendance: liveOverallAttendance,
    curriculumCompletionAvg: liveCurriculumAvg,
    catAvgScore: liveCatAvg,
    labAvgScore: liveLabAvg,
    pendingAttendanceSubmissionsCount: sessions.filter((s) => !s.attendanceRecords || s.attendanceRecords.length === 0).length
  };

  const liveDepartments: Department[] = departments.map((dept) => {
    const deptSubjects = subjects.filter((s) => s.departmentId === dept.id);
    const deptStudents = studentProfiles.filter((s) => s.departmentId === dept.id);
    const deptTeachers = users.filter((u) => u.departmentId === dept.id && u.role === 'teacher');

    const deptPlanned = deptSubjects.reduce((acc, s) => acc + (s.totalTopics || 0), 0);
    const deptDone = deptSubjects.reduce((acc, s) => acc + (s.completedTopics || 0), 0);
    const curriculumAvg = deptPlanned > 0 ? Math.round((deptDone / deptPlanned) * 100) : dept.curriculumAvg;

    const atRiskCount = deptStudents.filter((s) => s.riskLevel === 'high' || s.riskLevel === 'moderate').length;
    const delayedCount = deptSubjects.filter((s) => s.status === 'delayed').length;

    return {
      ...dept,
      studentCount: deptStudents.length > 0 ? deptStudents.length * 20 : dept.studentCount,
      teacherCount: deptTeachers.length || dept.teacherCount,
      curriculumAvg,
      studentsAtRiskCount: atRiskCount || dept.studentsAtRiskCount,
      delayedSubjectsCount: delayedCount
    };
  });

  const handleLoginSuccess = (user: User, mustChangePassword: boolean) => {
    setAuthenticatedUser(user);
    setCurrentRole(user.role);
    setIsAuthenticated(true);
    if (mustChangePassword) {
      setIsMandatoryPassChangeOpen(true);
    }
  };

  const handlePasswordChanged = (updatedUser: User) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === updatedUser.id ? { ...u, ...updatedUser } : u))
    );
    setAuthenticatedUser(updatedUser);
  };

  const handleSignOut = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_expires_at');
    setIsAuthenticated(false);
    setAuthenticatedUser(null);
    setIsMandatoryPassChangeOpen(false);
    setIsVoluntaryPassChangeOpen(false);
  };

  const handleUpdateAvatar = async (newAvatarBase64: string) => {
    try {
      const res = await fetch('/api/users/avatar', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, avatar: newAvatarBase64 })
      });
      if (res.ok) {
        setUsers((prev) => prev.map((u) => u.id === currentUser.id ? { ...u, avatar: newAvatarBase64 } : u));
        setAuthenticatedUser((prev) => prev ? { ...prev, avatar: newAvatarBase64 } : null);
      }
    } catch (e) {
      setUsers((prev) => prev.map((u) => u.id === currentUser.id ? { ...u, avatar: newAvatarBase64 } : u));
      setAuthenticatedUser((prev) => prev ? { ...prev, avatar: newAvatarBase64 } : null);
    }
  };

  const handleSwitchRoleContext = (role: Role) => {
    setCurrentRole(role);
    const userForRole = users.find((u) => u.role === role);
    if (userForRole) {
      setAuthenticatedUser(userForRole);
    }
  };

  const currentUser = authenticatedUser || users.find((u) => u.role === currentRole) || users[0];
  const arunProfile = studentProfiles.find((s) => s.id === 'student-1') || studentProfiles[0];
  const selectedStudentProfile = selectedStudentId
    ? studentProfiles.find((s) => s.id === selectedStudentId) || null
    : null;

  // Handlers
  const handleSaveSession = async (sessionData: any) => {
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...sessionData, teacherName: currentUser.name })
      });
      if (res.ok) {
        const data = await res.json();
        setSessions((prev) => [data.session, ...prev]);
        if (data.audit) setAuditLogs((prev) => [data.audit, ...prev]);
      } else {
        // Fallback local update
        const newSess: AcademicSession = { id: `sess-${Date.now()}`, ...sessionData };
        setSessions((prev) => [newSess, ...prev]);
      }
    } catch (e) {
      const newSess: AcademicSession = { id: `sess-${Date.now()}`, ...sessionData };
      setSessions((prev) => [newSess, ...prev]);
    }
  };

  const handleSaveAssessment = async (assessmentData: any) => {
    try {
      const res = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assessmentData)
      });
      if (res.ok) {
        const data = await res.json();
        setAssessments((prev) => [data.assessment, ...prev]);
      }
    } catch (e) {
      const newAss: Assessment = { id: `ass-${Date.now()}`, ...assessmentData };
      setAssessments((prev) => [newAss, ...prev]);
    }
  };

  const handleSaveLabSession = async (labData: any) => {
    try {
      const res = await fetch('/api/lab-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(labData)
      });
      if (res.ok) {
        const data = await res.json();
        setLabSessions((prev) => [data.labSession, ...prev]);
      }
    } catch (e) {
      const newLab: LabSession = { id: `labsess-${Date.now()}`, ...labData };
      setLabSessions((prev) => [newLab, ...prev]);
    }
  };

  const handleSaveNotes = async (noteData: any) => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteData)
      });
      if (res.ok) {
        const data = await res.json();
        setNotes((prev) => [data.note, ...prev]);
      }
    } catch (e) {
      const newNote: NotesItem = { id: `note-${Date.now()}`, ...noteData, date: '2026-08-10' };
      setNotes((prev) => [newNote, ...prev]);
    }
  };

  const handleSubmitAssignment = async (activityId: string, content: string, fileName: string) => {
    try {
      const res = await fetch(`/api/activities/${activityId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: currentUser.id,
          studentName: currentUser.name,
          registerNo: currentUser.registerNo,
          content,
          fileName
        })
      });
      if (res.ok) {
        const data = await res.json();
        setSubmissions((prev) => [data.submission, ...prev.filter((s) => s.id !== data.submission.id)]);
      }
    } catch (e) {
      const sub: ActivitySubmission = {
        id: `sub-${Date.now()}`,
        activityId,
        studentId: currentUser.id,
        studentName: currentUser.name,
        registerNo: currentUser.registerNo || '312421104012',
        submittedAt: new Date().toLocaleString(),
        status: 'submitted',
        content,
        fileAttachment: fileName
      };
      setSubmissions((prev) => [sub, ...prev]);
    }
  };

  const handleGradeSubmission = (submissionId: string, score: number, feedback: string) => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === submissionId ? { ...s, score, feedback, status: 'evaluated' } : s))
    );
  };

  const handleAdminAddUser = async (userData: Partial<User>) => {
    try {
      const res = await fetch('/api/admin/entity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'user', payload: userData, adminName: currentUser.name })
      });
      if (res.ok) {
        const data = await res.json();
        setUsers((prev) => [...prev, data.entity]);
      }
    } catch (e) {
      const newUser: User = {
        id: `usr-${Date.now()}`,
        username: userData.username || 'user',
        password: userData.password || 'welcome123',
        mustChangePassword: userData.mustChangePassword !== undefined ? userData.mustChangePassword : true,
        name: userData.name || 'New Faculty',
        email: userData.email || 'user@institution.edu',
        role: userData.role || 'teacher',
        title: userData.title || 'Faculty Member',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
      };
      setUsers((prev) => [...prev, newUser]);
    }
  };

  const handleAdminAddDepartment = async (deptData: Partial<Department>) => {
    const newDept: Department = {
      id: `dept-${Date.now()}`,
      code: deptData.code || 'NEW',
      name: deptData.name || 'New Department',
      hodName: deptData.hodName || 'Dr. Faculty',
      studentCount: 120,
      teacherCount: 12,
      attendanceAvg: 85,
      curriculumAvg: 80,
      catAvg: 75,
      labAvg: 82,
      studentsAtRiskCount: 2,
      delayedSubjectsCount: 0
    };
    setDepartments((prev) => [...prev, newDept]);
  };

  const handleAdminAddSubject = async (subjData: Partial<Subject>) => {
    const newSubj: Subject = {
      id: `subj-${Date.now()}`,
      code: subjData.code || 'CS505',
      name: subjData.name || 'Operating Systems',
      departmentId: 'dept-cse',
      semester: 5,
      teacherId: 'teacher-1',
      teacherName: 'Prof. Raj Kumar',
      classId: 'class-cse-a',
      type: subjData.type || 'theory',
      totalUnits: 5,
      totalTopics: 20,
      completedTopics: 0,
      status: 'on_track'
    };
    setSubjects((prev) => [...prev, newSubj]);
  };

  const handleAdminAddClass = async (classData: Partial<ClassEntity>) => {
    try {
      const res = await fetch('/api/admin/entity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'class', payload: classData, adminName: currentUser.name })
      });
      if (res.ok) {
        const data = await res.json();
        setClasses((prev) => [...prev, data.entity]);
        if (data.audit) setAuditLogs((prev) => [data.audit, ...prev]);
      }
    } catch (e) {
      const newClass: ClassEntity = {
        id: `class-${Date.now()}`,
        code: classData.code || 'NEW',
        name: classData.name || 'New Class',
        departmentId: classData.departmentId || 'dept-cse',
        year: Number(classData.year) || 1,
        semester: Number(classData.semester) || 1,
        studentCount: Number(classData.studentCount) || 40,
        advisorName: classData.advisorName || 'TBD'
      };
      setClasses((prev) => [...prev, newClass]);
    }
  };

  const handleTeacherAddActivity = async (activityData: Partial<Activity>) => {
    try {
      const res = await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...activityData, teacherId: currentUser.id, teacherName: currentUser.name })
      });
      if (res.ok) {
        const data = await res.json();
        setActivities((prev) => [...prev, data.activity]);
        if (data.audit) setAuditLogs((prev) => [data.audit, ...prev]);
      }
    } catch (e) {
      const newAct: Activity = {
        id: `act-${Date.now()}`,
        subjectId: activityData.subjectId || 'subj-1',
        subjectName: activityData.subjectName || 'Course',
        teacherId: currentUser.id,
        teacherName: currentUser.name,
        classId: activityData.classId || 'class-cse-a',
        title: activityData.title || 'New Assignment',
        type: activityData.type || 'assignment',
        dueDate: activityData.dueDate || '2026-08-20',
        totalMarks: Number(activityData.totalMarks) || 20,
        description: activityData.description || '',
        submissionsCount: 0,
        totalStudents: 40,
        gformUrl: activityData.gformUrl
      };
      setActivities((prev) => [...prev, newAct]);
    }
  };

  const handleAssignHod = async (deptId: string, hodUserId: string, fallbackHodName?: string) => {
    const user = users.find((u) => u.id === hodUserId);
    const hodName = user ? user.name : fallbackHodName || 'TBD';

    setDepartments((prev) =>
      prev.map((d) => (d.id === deptId ? { ...d, hodName } : d))
    );

    if (user) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === hodUserId
            ? { ...u, role: 'hod' as Role, title: `Head of Department (${deptId.replace('dept-', '').toUpperCase()})` }
            : u
        )
      );
    }

    try {
      await fetch('/api/admin/assign-hod', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ departmentId: deptId, hodUserId, hodName, adminName: currentUser.name })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAssignClassAdvisor = async (classId: string, teacherUserId: string, fallbackAdvisorName?: string) => {
    const teacher = users.find((u) => u.id === teacherUserId);
    const advisorName = teacher ? teacher.name : fallbackAdvisorName || 'TBD';

    setClasses((prev) =>
      prev.map((c) => (c.id === classId ? { ...c, advisorName } : c))
    );

    try {
      await fetch('/api/admin/assign-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classId, teacherUserId, advisorName, adminName: currentUser.name })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAssignSubjectTeacher = async (subjectId: string, teacherUserId: string, fallbackTeacherName?: string) => {
    const teacher = users.find((u) => u.id === teacherUserId);
    const teacherName = teacher ? teacher.name : fallbackTeacherName || 'TBD';

    setSubjects((prev) =>
      prev.map((s) => (s.id === subjectId ? { ...s, teacherName, teacherId: teacherUserId } : s))
    );

    try {
      await fetch('/api/admin/assign-subject-teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subjectId, teacherUserId, teacherName, adminName: currentUser.name })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAssignFacultyDept = async (teacherUserId: string, deptId: string, deptName: string) => {
    try {
      const res = await fetch('/api/admin/assign-faculty-dept', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: teacherUserId, departmentId: deptId, departmentName: deptName, adminName: currentUser.name })
      });
      if (res.ok) {
        const data = await res.json();
        setUsers((prev) => prev.map((u) => u.id === teacherUserId ? data.user : u));
        if (data.audit) setAuditLogs((prev) => [data.audit, ...prev]);
      }
    } catch (e) {
      setUsers((prev) => prev.map((u) => u.id === teacherUserId ? { ...u, departmentId: deptId, departmentName: deptName } : u));
    }
  };

  const handleUpdateDepartmentCustomization = async (deptId: string, customData: any) => {
    try {
      const res = await fetch(`/api/admin/departments/${deptId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...customData, adminName: currentUser.name })
      });
      if (res.ok) {
        const data = await res.json();
        setDepartments((prev) => prev.map((d) => d.id === deptId ? data.department : d));
        if (data.audit) setAuditLogs((prev) => [data.audit, ...prev]);
      }
    } catch (e) {
      setDepartments((prev) => prev.map((d) => d.id === deptId ? { ...d, ...customData } : d));
    }
  };

  const handleAssignStudentToClass = async (studentId: string, classId: string) => {
    try {
      const res = await fetch('/api/hod/assign-student', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, classId, hodName: currentUser.name })
      });
      if (res.ok) {
        const data = await res.json();
        setStudentProfiles((prev) => prev.map((s) => s.id === studentId ? data.studentProfile : s));
        setUsers((prev) => prev.map((u) => u.id === studentId ? { ...u, className: data.className } : u));
        if (data.audit) setAuditLogs((prev) => [data.audit, ...prev]);
      }
    } catch (e) {
      const cls = classes.find(c => c.id === classId);
      setStudentProfiles((prev) => prev.map((s) => s.id === studentId ? { ...s, className: cls ? cls.name : 'CSE-B' } : s));
      setUsers((prev) => prev.map((u) => u.id === studentId ? { ...u, className: cls ? cls.name : 'CSE-B' } : u));
    }
  };

  const handleSaveSyllabus = async (subjectId: string, topicsList: any[], submitForApproval: boolean) => {
    try {
      const res = await fetch('/api/syllabus/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subjectId, topicsList, submitForApproval, teacherName: currentUser.name })
      });
      if (res.ok) {
        const data = await res.json();
        setSubjects((prev) => prev.map((s) => s.id === subjectId ? data.subject : s));
        setTopics((prev) => [...prev.filter(t => t.subjectId !== subjectId), ...data.topics]);
        if (data.audit) setAuditLogs((prev) => [data.audit, ...prev]);
      }
    } catch (e) {
      setSubjects((prev) => prev.map((s) => s.id === subjectId ? { ...s, totalTopics: topicsList.length, syllabusStatus: submitForApproval ? 'pending_approval' : 'draft' } : s));
      const newTopics = topicsList.map((t, idx) => ({
        id: `topic-${subjectId}-${idx}-${Date.now()}`,
        subjectId,
        unitNumber: Number(t.unitNumber) || 1,
        unitName: t.unitName,
        title: t.title,
        plannedHours: Number(t.plannedHours) || 2,
        status: 'pending' as const
      }));
      setTopics((prev) => [...prev.filter(t => t.subjectId !== subjectId), ...newTopics]);
    }
  };

  const handleUpdateSyllabusStatus = async (subjectId: string, status: 'approved' | 'rejected', remarks?: string) => {
    try {
      const res = await fetch('/api/syllabus/status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subjectId, status, remarks, hodName: currentUser.name })
      });
      if (res.ok) {
        const data = await res.json();
        setSubjects((prev) => prev.map((s) => s.id === subjectId ? data.subject : s));
        if (data.audit) setAuditLogs((prev) => [data.audit, ...prev]);
      }
    } catch (e) {
      setSubjects((prev) => prev.map((s) => s.id === subjectId ? { ...s, syllabusStatus: status, syllabusRemarks: remarks } : s));
    }
  };

  const handleUpdateTopicStatus = async (topicId: string, status: 'completed' | 'in_progress' | 'pending') => {
    try {
      const res = await fetch(`/api/topics/${topicId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, teacherName: currentUser.name })
      });
      if (res.ok) {
        const data = await res.json();
        setTopics((prev) => prev.map((t) => t.id === topicId ? data.topic : t));
        setSubjects((prev) => prev.map((s) => s.id === data.subject.id ? data.subject : s));
        if (data.audit) setAuditLogs((prev) => [data.audit, ...prev]);
      }
    } catch (e) {
      setTopics((prev) => prev.map((t) => t.id === topicId ? { ...t, status } : t));
      const topic = topics.find(t => t.id === topicId);
      if (topic) {
        const subjId = topic.subjectId;
        const subjTopics = topics.map((t) => t.id === topicId ? { ...t, status } : t).filter(t => t.subjectId === subjId);
        const completed = subjTopics.filter(t => t.status === 'completed').length;
        setSubjects((prev) => prev.map((s) => s.id === subjId ? { ...s, completedTopics: completed } : s));
      }
    }
  };

  if (!isAuthenticated) {
    return (
      <LoginScreen
        allUsers={users}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans antialiased flex flex-col">
      
      {/* Navbar */}
      <Header
        currentRole={currentRole}
        currentUser={currentUser}
        allUsers={users}
        onSwitchRole={handleSwitchRoleContext}
        onOpenAuditLogs={() => setIsAuditLogsOpen(true)}
        onOpenChangePasswordModal={() => setIsVoluntaryPassChangeOpen(true)}
        onSignOut={handleSignOut}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onUpdateAvatar={handleUpdateAvatar}
      />

      {/* Main Role-Based Dashboard View */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {currentRole === 'admin' && (
          <AdminDashboard
            users={users}
            departments={liveDepartments}
            stats={liveStats}
            auditLogs={auditLogs}
            academicCalendar={academicCalendar}
            onAddUser={handleAdminAddUser}
            onAddDepartment={handleAdminAddDepartment}
            onAssignHod={handleAssignHod}
            onAssignFacultyDept={handleAssignFacultyDept}
            onUpdateAcademicCalendar={handleUpdateAcademicCalendar}
            onUpdateDepartmentCustomization={handleUpdateDepartmentCustomization}
            onOpenAuditLogs={() => setIsAuditLogsOpen(true)}
          />
        )}

        {currentRole === 'principal' && (
          <PrincipalDashboard
            departments={liveDepartments}
            subjects={subjects}
            stats={liveStats}
            studentProfiles={studentProfiles}
            onSelectStudentProfile={(id) => setSelectedStudentId(id)}
          />
        )}

        {currentRole === 'hod' && (
          <HODDashboard
            department={liveDepartments[0]}
            subjects={subjects}
            classes={classes}
            users={users}
            studentProfiles={studentProfiles}
            onSelectStudentProfile={(id) => setSelectedStudentId(id)}
            onAddClass={handleAdminAddClass}
            onAddSubject={handleAdminAddSubject}
            onAssignClassAdvisor={handleAssignClassAdvisor}
            onAssignSubjectTeacher={handleAssignSubjectTeacher}
            onAssignStudentToClass={handleAssignStudentToClass}
            onUpdateSyllabusStatus={handleUpdateSyllabusStatus}
          />
        )}

        {currentRole === 'teacher' && (
          <TeacherDashboard
            currentUser={currentUser}
            subjects={subjects}
            topics={topics}
            sessions={sessions}
            notes={notes}
            activities={activities}
            submissions={submissions}
            assessments={assessments}
            labSessions={labSessions}
            students={studentProfiles}
            onOpenLogSessionModal={() => setIsLogSessionOpen(true)}
            onOpenEnterMarksModal={() => setIsEnterMarksOpen(true)}
            onOpenLabPerformanceModal={() => setIsLabPerformanceOpen(true)}
            onOpenNotesModal={handleOpenNotesModal}
            onGradeSubmission={handleGradeSubmission}
            onSelectStudentProfile={(id) => setSelectedStudentId(id)}
            onAddActivity={handleTeacherAddActivity}
            classes={classes}
            onSaveSyllabus={handleSaveSyllabus}
            onUpdateTopicStatus={handleUpdateTopicStatus}
          />
        )}

        {currentRole === 'student' && (
          <StudentDashboard
            currentUser={currentUser}
            studentProfile={arunProfile}
            sessions={sessions}
            notes={notes}
            activities={activities}
            submissions={submissions}
            assessments={assessments}
            assessmentMarks={assessmentMarks}
            labSessions={labSessions}
            onSubmitAssignment={handleSubmitAssignment}
            onOpenNotesModal={() => handleOpenNotesModal()}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <span>Smart Curriculum Activity & Attendance Management System © 2026</span>
        </div>
      </footer>

      {/* Modals */}
      <LogSessionModal
        isOpen={isLogSessionOpen}
        onClose={() => setIsLogSessionOpen(false)}
        subjects={subjects}
        topics={topics}
        onSaveSession={handleSaveSession}
      />

      <EnterMarksModal
        isOpen={isEnterMarksOpen}
        onClose={() => setIsEnterMarksOpen(false)}
        subjects={subjects}
        onSaveAssessment={handleSaveAssessment}
      />

      <LabPerformanceModal
        isOpen={isLabPerformanceOpen}
        onClose={() => setIsLabPerformanceOpen(false)}
        subjects={subjects}
        onSaveLabSession={handleSaveLabSession}
      />

      <NotesViewerModal
        isOpen={isNotesModalOpen}
        onClose={() => setIsNotesModalOpen(false)}
        subjects={subjects}
        onSaveNotes={handleSaveNotes}
        prefilledNote={prefilledNote}
      />

      <AuditLogModal
        isOpen={isAuditLogsOpen}
        onClose={() => setIsAuditLogsOpen(false)}
        auditLogs={auditLogs}
      />

      <StudentProfileModal
        student={selectedStudentProfile}
        onClose={() => setSelectedStudentId(null)}
      />

      {/* Change Password Modals */}
      <ChangePasswordModal
        isOpen={isMandatoryPassChangeOpen}
        isMandatoryInitialChange={true}
        currentUser={currentUser}
        onClose={() => setIsMandatoryPassChangeOpen(false)}
        onPasswordChanged={handlePasswordChanged}
      />

      <ChangePasswordModal
        isOpen={isVoluntaryPassChangeOpen}
        isMandatoryInitialChange={false}
        currentUser={currentUser}
        onClose={() => setIsVoluntaryPassChangeOpen(false)}
        onPasswordChanged={handlePasswordChanged}
      />

    </div>
  );
}
