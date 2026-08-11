import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db.js';
import {
  AcademicSession,
  AttendanceRecord,
  NotesItem,
  Activity,
  ActivitySubmission,
  Assessment,
  AssessmentMark,
  LabSession,
  LabRecord,
  AuditLog,
  User,
  Department,
  ClassEntity,
  Subject
} from './src/types';

// Wire database reference lists
let users = db.getTable('users');
let departments = db.getTable('departments');
let classes = db.getTable('classes');
let subjects = db.getTable('subjects');
let topics = db.getTable('topics');
let sessions = db.getTable('sessions');
let notes = db.getTable('notes');
let activities = db.getTable('activities');
let submissions = db.getTable('submissions');
let assessments = db.getTable('assessments');
let assessmentMarks = db.getTable('assessmentMarks');
let labSessions = db.getTable('labSessions');
let labRecords = db.getTable('labRecords');
let studentProfiles = db.getTable('studentProfiles');
let auditLogs = db.getTable('auditLogs');
let stats = db.getStats();
let academicCalendar = db.getCalendar();

// Session manager store for 30 minutes idle timeout
const activeSessions = new Map<string, { userId: string; username: string; role: string; expiresAt: number }>();

const createSession = (userId: string, username: string, role: string) => {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + 30 * 60 * 1000; // 30 mins
  activeSessions.set(token, { userId, username, role, expiresAt });
  return { token, expiresAt };
};

const validateSession = (token: string) => {
  const session = activeSessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    return null;
  }
  // Slide expiration window
  session.expiresAt = Date.now() + 30 * 60 * 1000;
  return session;
};

// Express authentication check middleware
const requireAuth = (allowedRoles?: string[]) => {
  return (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized. Authorization Bearer token missing.' });
    }
    const token = authHeader.split(' ')[1];
    const session = validateSession(token);
    if (!session) {
      return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    }
    if (allowedRoles && !allowedRoles.includes(session.role)) {
      return res.status(403).json({ error: `Forbidden. Role '${session.role}' lacks sufficient privileges.` });
    }
    req.sessionUser = session;
    next();
  };
};

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  // Transaction-per-Request and Database Persistence Middleware
  app.use((req, res, next) => {
    db.beginTransaction();
    res.on('finish', () => {
      if (res.statusCode >= 400) {
        db.rollback();
      } else {
        db.commit();
      }
    });
    next();
  });

  // API Routes
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Authentication & Login Endpoint
  app.post('/api/auth/login', (req, res) => {
    const { usernameOrEmail, password } = req.body;
    if (!usernameOrEmail || !password) {
      return res.status(400).json({ success: false, message: 'User ID / Email and password are required.' });
    }

    const query = String(usernameOrEmail).trim().toLowerCase();
    const user = users.find(
      (u) => u.username.toLowerCase() === query || u.email.toLowerCase() === query || u.id.toLowerCase() === query
    );

    if (!user) {
      return res.status(401).json({ success: false, message: 'User ID or Email not found.' });
    }

    if (user.password && user.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid password. Please check credentials.' });
    }

    // Success
    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: user.name,
      userRole: user.role,
      action: 'User Authentication Login',
      entity: `User: ${user.name} (${user.username})`,
      details: `Successful login to RBAC role [${user.role.toUpperCase()}]. First login flag: ${user.mustChangePassword ? 'YES' : 'NO'}.`
    };
    auditLogs.unshift(audit);

    const session = createSession(user.id, user.username, user.role);

    res.json({
      success: true,
      user,
      token: session.token,
      expiresAt: session.expiresAt,
      mustChangePassword: !!user.mustChangePassword
    });
  });

  // Change Password Endpoint (for First Login forced change or voluntary profile change)
  app.post('/api/auth/change-password', (req, res) => {
    const { userId, currentPassword, newPassword } = req.body;
    const user = users.find((u) => u.id === userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Verify current password if user already has one and is not forced
    if (user.password && user.password !== currentPassword && !user.mustChangePassword) {
      return res.status(400).json({ success: false, message: 'Current password does not match.' });
    }

    const passwordPolicyRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordPolicyRegex.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, one number, and one special character (@, $, !, %, *, ?, &).'
      });
    }

    user.password = newPassword;
    user.mustChangePassword = false;

    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: user.name,
      userRole: user.role,
      action: 'Password Changed',
      entity: `User: ${user.name}`,
      details: `Password updated successfully. Initial password change flag cleared.`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, user, message: 'Password updated successfully!' });
  });

  // Admin Reset User Password Endpoint
  app.post('/api/admin/reset-password', requireAuth(['admin']), (req, res) => {
    const { userId, newPassword, adminName } = req.body;
    const user = users.find((u) => u.id === userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const resetPass = newPassword || 'tempPass123!';
    user.password = resetPass;
    user.mustChangePassword = true;

    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: adminName || 'System Admin',
      userRole: 'admin',
      action: 'User Password Reset',
      entity: `User: ${user.name}`,
      details: `Admin reset password for ${user.name} (${user.username}). User prompted to change password on next login.`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, user, newPassword: resetPass, message: `Password reset to "${resetPass}" for ${user.name}.` });
  });

  app.get('/api/initial-data', requireAuth(), (_req, res) => {
    res.json({
      users,
      departments,
      classes,
      subjects,
      topics,
      sessions,
      notes,
      activities,
      submissions,
      assessments,
      assessmentMarks,
      labSessions,
      labRecords,
      studentProfiles,
      auditLogs,
      stats,
      academicCalendar
    });
  });

  // Academic Session Calendar Management
  app.get('/api/academic-calendar', requireAuth(), (_req, res) => {
    res.json(academicCalendar);
  });

  app.post('/api/academic-calendar', requireAuth(['admin']), (req, res) => {
    const { academicYear, termType, currentSemester, startDate, endDate, workingDays, holidaysCount, examPeriod, sessionStatus, batchConfigs, adminName } = req.body;
    
    Object.assign(academicCalendar, {
      academicYear: academicYear || academicCalendar.academicYear,
      termType: termType || academicCalendar.termType,
      currentSemester: currentSemester || academicCalendar.currentSemester,
      startDate: startDate || academicCalendar.startDate,
      endDate: endDate || academicCalendar.endDate,
      workingDays: workingDays !== undefined ? Number(workingDays) : academicCalendar.workingDays,
      holidaysCount: holidaysCount !== undefined ? Number(holidaysCount) : academicCalendar.holidaysCount,
      examPeriod: examPeriod || academicCalendar.examPeriod,
      sessionStatus: sessionStatus || academicCalendar.sessionStatus,
      batchConfigs: batchConfigs || academicCalendar.batchConfigs
    });

    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: adminName || 'System Admin',
      userRole: 'admin',
      action: 'Academic Session Calendar Updated',
      entity: `Session: ${academicCalendar.academicYear} (${academicCalendar.termType})`,
      details: `Admin updated academic session calendar for 1st-4th Years. Term: ${academicCalendar.startDate} to ${academicCalendar.endDate}. Status: ${academicCalendar.sessionStatus}.`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, academicCalendar, audit });
  });

  // Log Academic Session (Theory, Lab, or CAT)
  app.post('/api/sessions', requireAuth(['teacher']), (req, res) => {
    try {
      const body = req.body;
      const newSession: AcademicSession = {
        id: `sess-${Date.now()}`,
        subjectId: body.subjectId,
        subjectCode: body.subjectCode || 'CS501',
        subjectName: body.subjectName,
        classId: body.classId,
        className: body.className,
        teacherId: body.teacherId || 'teacher-1',
        teacherName: body.teacherName || 'Prof. Raj Kumar',
        date: body.date || new Date().toISOString().split('T')[0],
        timeSlot: body.timeSlot || '09:00 AM - 10:00 AM',
        sessionType: body.sessionType || 'theory',
        unitName: body.unitName,
        topicId: body.topicId,
        topicName: body.topicName,
        topicStatus: body.topicStatus || 'completed',
        notesText: body.notesText,
        notesLink: body.notesLink,
        attendanceRecords: body.attendanceRecords || [],
        presentCount: body.presentCount || 0,
        absentCount: body.absentCount || 0,
        totalStudents: body.totalStudents || 40
      };

      sessions.unshift(newSession);

      // Add audit log
      const audit: AuditLog = {
        id: `audit-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        userName: newSession.teacherName,
        userRole: 'teacher',
        action: 'Academic Session Recorded',
        entity: `Session: ${newSession.subjectName}`,
        details: `Logged ${newSession.sessionType.toUpperCase()} session for topic "${newSession.topicName}". Present: ${newSession.presentCount}/${newSession.totalStudents}.`
      };
      auditLogs.unshift(audit);

      // If notes added, publish notes item
      if (body.notesText) {
        const noteItem: NotesItem = {
          id: `note-${Date.now()}`,
          subjectId: newSession.subjectId,
          subjectName: newSession.subjectName,
          unitName: newSession.unitName || 'Unit Topic Notes',
          topicName: newSession.topicName || 'Class Discussion',
          teacherName: newSession.teacherName,
          date: newSession.date,
          content: body.notesText,
          resourcesUrl: body.notesLink,
          tags: [newSession.subjectCode, newSession.sessionType]
        };
        notes.unshift(noteItem);
      }

      res.status(201).json({ success: true, session: newSession, audit });
    } catch (err) {
      res.status(500).json({ error: 'Failed to record session' });
    }
  });

  // Update Attendance
  app.put('/api/attendance', requireAuth(['teacher', 'hod']), (req, res) => {
    const { sessionId, studentId, newStatus, userName } = req.body;
    const sess = sessions.find((s) => s.id === sessionId);
    if (!sess) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const rec = sess.attendanceRecords.find((r) => r.studentId === studentId);
    if (rec) {
      const oldStatus = rec.status;
      rec.status = newStatus;

      // Recalculate counts
      sess.presentCount = sess.attendanceRecords.filter((r) => r.status === 'present' || r.status === 'late').length;
      sess.absentCount = sess.attendanceRecords.filter((r) => r.status === 'absent').length;

      // Log audit
      const audit: AuditLog = {
        id: `audit-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        userName: userName || 'Teacher',
        userRole: 'teacher',
        action: 'Attendance Status Altered',
        entity: `Student: ${rec.studentName}`,
        details: `Changed attendance for ${rec.studentName} in ${sess.subjectName} (${sess.date}) from ${oldStatus} to ${newStatus}.`,
        oldValue: oldStatus,
        newValue: newStatus
      };
      auditLogs.unshift(audit);

      res.json({ success: true, session: sess, audit });
    } else {
      res.status(404).json({ error: 'Student record not found in session' });
    }
  });

  // Update User Profile Avatar
  app.put('/api/users/avatar', requireAuth(), (req, res) => {
    const { userId, avatar } = req.body;
    if (!userId || !avatar) {
      return res.status(400).json({ error: 'userId and avatar are required.' });
    }
    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    user.avatar = avatar;

    // Log audit
    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: user.name,
      userRole: user.role,
      action: 'Profile Avatar Updated',
      entity: `User: ${user.name}`,
      details: `User ${user.name} changed their profile avatar image.`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, user, audit });
  });

  // Update Syllabus Status (Approve/Reject)
  app.put('/api/syllabus/status', requireAuth(['hod']), (req, res) => {
    const { subjectId, status, remarks, hodName } = req.body;
    if (!subjectId || !status) {
      return res.status(400).json({ error: 'subjectId and status are required.' });
    }
    const subj = subjects.find(s => s.id === subjectId);
    if (!subj) {
      return res.status(404).json({ error: 'Subject not found.' });
    }
    subj.syllabusStatus = status;
    if (remarks !== undefined) {
      subj.syllabusRemarks = remarks;
    }

    // Log audit
    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: hodName || 'HOD',
      userRole: 'hod',
      action: status === 'approved' ? 'Syllabus Approved' : 'Syllabus Rejected',
      entity: `Subject: ${subj.code}`,
      details: `HOD ${hodName} ${status} syllabus for ${subj.name} (${subj.code}). Remarks: "${remarks || 'None'}".`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, subject: subj, audit });
  });

  // Create/Update Syllabus Topics by Teacher
  app.post('/api/syllabus/topics', requireAuth(['teacher']), (req, res) => {
    const { subjectId, topicsList, submitForApproval, teacherName } = req.body;
    if (!subjectId || !topicsList) {
      return res.status(400).json({ error: 'subjectId and topicsList are required.' });
    }
    const subj = subjects.find(s => s.id === subjectId);
    if (!subj) {
      return res.status(404).json({ error: 'Subject not found.' });
    }

    // Mutate the topics array in place to maintain db reference
    const remainingTopics = topics.filter(t => t.subjectId !== subjectId);
    topics.length = 0;
    topics.push(...remainingTopics);

    // Insert new topics
    const newTopics = topicsList.map((t: any, idx: number) => ({
      id: `topic-${subjectId}-${idx}-${Date.now()}`,
      subjectId,
      unitNumber: Number(t.unitNumber) || 1,
      unitName: t.unitName || `Unit ${t.unitNumber}`,
      title: t.title || 'Introduction',
      plannedHours: Number(t.plannedHours) || 2,
      status: 'pending' as const
    }));

    topics.push(...newTopics);

    // Update subject topics count and status
    subj.totalTopics = newTopics.length;
    subj.syllabusStatus = submitForApproval ? 'pending_approval' : 'draft';

    // Log audit
    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: teacherName || 'Faculty',
      userRole: 'teacher',
      action: submitForApproval ? 'Syllabus Submitted for Approval' : 'Syllabus Saved as Draft',
      entity: `Subject: ${subj.code}`,
      details: `Faculty ${teacherName} defined ${newTopics.length} topics for ${subj.name} (${subj.code}). Status: ${subj.syllabusStatus.toUpperCase()}.`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, subject: subj, topics: newTopics, audit });
  });

  // Assign Faculty to Department by Admin
  app.put('/api/admin/assign-faculty-dept', requireAuth(['admin']), (req, res) => {
    const { userId, departmentId, departmentName, adminName } = req.body;
    if (!userId || !departmentId || !departmentName) {
      return res.status(400).json({ error: 'userId, departmentId, and departmentName are required.' });
    }
    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    user.departmentId = departmentId;
    user.departmentName = departmentName;

    // Log audit
    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: adminName || 'Admin',
      userRole: 'admin',
      action: 'Faculty Assigned to Dept',
      entity: `User: ${user.name}`,
      details: `Admin assigned faculty ${user.name} to department ${departmentName} (${departmentId}).`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, user, audit });
  });

  // Assign Student to Class by HOD
  app.put('/api/hod/assign-student', requireAuth(['hod']), (req, res) => {
    const { studentId, classId, hodName } = req.body;
    if (!studentId || !classId) {
      return res.status(400).json({ error: 'studentId and classId are required.' });
    }
    const cls = classes.find(c => c.id === classId);
    if (!cls) {
      return res.status(404).json({ error: 'Class not found.' });
    }
    
    // Find or create student profile
    let studentProf = studentProfiles.find(s => s.id === studentId);
    const user = users.find(u => u.id === studentId);
    const studentName = user ? user.name : 'Student';
    const registerNo = user ? user.username : `3124${Date.now().toString().slice(-8)}`;

    const dept = departments.find(d => d.id === cls.departmentId);
    const deptName = dept ? dept.name : 'Computer Science & Engineering';

    if (!studentProf) {
      studentProf = {
        id: studentId,
        registerNo,
        name: studentName,
        className: cls.name,
        departmentId: cls.departmentId,
        departmentName: deptName,
        overallAttendance: 100,
        catAverage: 75,
        labPerformance: 80,
        assignmentCompletionRate: 100,
        riskLevel: 'low',
        riskReason: ''
      };
      studentProfiles.push(studentProf);
    } else {
      studentProf.className = cls.name;
      studentProf.departmentId = cls.departmentId;
      studentProf.departmentName = deptName;
    }

    if (user) {
      user.className = cls.name;
      user.departmentId = cls.departmentId;
    }

    // Log audit
    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: hodName || 'HOD',
      userRole: 'hod',
      action: 'Student Assigned to Class',
      entity: `Student: ${studentName}`,
      details: `HOD ${hodName} assigned student ${studentName} to class ${cls.name}.`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, studentProfile: studentProf, className: cls.name, audit });
  });

  // Update Topic Status
  app.put('/api/topics/:id/status', requireAuth(['teacher']), (req, res) => {
    const topicId = req.params.id;
    const { status, teacherName } = req.body;
    const topic = topics.find(t => t.id === topicId);
    if (!topic) {
      return res.status(404).json({ error: 'Topic not found.' });
    }
    topic.status = status;

    // Update subject completedTopics count
    const subj = subjects.find(s => s.id === topic.subjectId);
    if (subj) {
      const subjTopics = topics.filter(t => t.subjectId === subj.id);
      subj.completedTopics = subjTopics.filter(t => t.status === 'completed').length;
    }

    // Log audit
    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: teacherName || 'Faculty',
      userRole: 'teacher',
      action: 'Topic Progress Updated',
      entity: `Topic: ${topic.title}`,
      details: `Faculty ${teacherName} marked topic "${topic.title}" as ${status.toUpperCase()} (Subject: ${subj ? subj.code : 'N/A'}).`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, topic, subject: subj, audit });
  });

  // Publish Class Notes
  app.post('/api/notes', requireAuth(['teacher']), (req, res) => {
    const { subjectId, subjectName, unitName, topicName, teacherName, content, resourcesUrl, tags } = req.body;
    const newNote: NotesItem = {
      id: `note-${Date.now()}`,
      subjectId,
      subjectName,
      unitName,
      topicName,
      teacherName: teacherName || 'Prof. Raj Kumar',
      date: new Date().toISOString().split('T')[0],
      content,
      resourcesUrl,
      tags: tags || ['Class Notes']
    };
    notes.unshift(newNote);

    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: newNote.teacherName,
      userRole: 'teacher',
      action: 'Notes Published',
      entity: `Topic: ${topicName}`,
      details: `Published class study materials for ${subjectName} - ${topicName}`
    };
    auditLogs.unshift(audit);

    res.status(201).json({ success: true, note: newNote });
  });

  // Create Activity / Assignment
  app.post('/api/activities', requireAuth(['teacher']), (req, res) => {
    const body = req.body;
    const newAct: Activity = {
      id: `act-${Date.now()}`,
      subjectId: body.subjectId,
      subjectName: body.subjectName,
      teacherId: body.teacherId || 'teacher-1',
      teacherName: body.teacherName || 'Prof. Raj Kumar',
      classId: body.classId || 'class-cse-a',
      title: body.title,
      type: body.type || 'assignment',
      dueDate: body.dueDate,
      totalMarks: Number(body.totalMarks) || 20,
      description: body.description,
      submissionsCount: 0,
      totalStudents: 40
    };
    activities.unshift(newAct);

    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: newAct.teacherName,
      userRole: 'teacher',
      action: 'Activity Assigned',
      entity: `${newAct.type.toUpperCase()}: ${newAct.title}`,
      details: `Assigned new ${newAct.type} for ${newAct.subjectName}. Due date: ${newAct.dueDate}`
    };
    auditLogs.unshift(audit);

    res.status(201).json({ success: true, activity: newAct });
  });

  // Submit Activity
  app.post('/api/activities/:id/submit', requireAuth(['student']), (req, res) => {
    const activityId = req.params.id;
    const { studentId, studentName, registerNo, content, fileName } = req.body;

    const act = activities.find((a) => a.id === activityId);
    if (!act) return res.status(404).json({ error: 'Activity not found' });

    let sub = submissions.find((s) => s.activityId === activityId && s.studentId === studentId);
    if (!sub) {
      sub = {
        id: `sub-${Date.now()}`,
        activityId,
        studentId,
        studentName: studentName || 'Arun Kumar',
        registerNo: registerNo || '312421104012',
        submittedAt: new Date().toLocaleString(),
        status: 'submitted',
        content,
        fileAttachment: fileName || 'Submission_Document.pdf'
      };
      submissions.unshift(sub);
      act.submissionsCount += 1;
    } else {
      sub.submittedAt = new Date().toLocaleString();
      sub.status = 'submitted';
      sub.content = content;
      sub.fileAttachment = fileName || sub.fileAttachment;
    }

    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: sub.studentName,
      userRole: 'student',
      action: 'Activity Submitted',
      entity: `Submission: ${act.title}`,
      details: `Student ${sub.studentName} (${sub.registerNo}) submitted work for ${act.title}.`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, submission: sub, activity: act });
  });

  // Record CAT Assessment & Marks
  app.post('/api/assessments', requireAuth(['teacher']), (req, res) => {
    const { subjectId, subjectName, classId, className, title, maxMarks, date, marksList } = req.body;

    const newAss: Assessment = {
      id: `ass-${Date.now()}`,
      subjectId,
      subjectName,
      classId,
      className,
      title,
      maxMarks: Number(maxMarks) || 50,
      date: date || new Date().toISOString().split('T')[0],
      averageScore: 0,
      passedCount: 0
    };

    let totalMarksSum = 0;
    let passed = 0;

    if (Array.isArray(marksList)) {
      marksList.forEach((m: any) => {
        const score = Number(m.marksObtained) || 0;
        totalMarksSum += score;
        const pct = Math.round((score / newAss.maxMarks) * 100);
        if (pct >= 50) passed++;

        const markObj: AssessmentMark = {
          id: `mark-${Date.now()}-${Math.random()}`,
          assessmentId: newAss.id,
          studentId: m.studentId,
          studentName: m.studentName,
          registerNo: m.registerNo,
          marksObtained: score,
          maxMarks: newAss.maxMarks,
          percentage: pct,
          grade: pct >= 90 ? 'O' : pct >= 80 ? 'A+' : pct >= 70 ? 'A' : pct >= 60 ? 'B+' : pct >= 50 ? 'B' : 'U'
        };
        assessmentMarks.unshift(markObj);
      });

      newAss.averageScore = marksList.length ? Math.round((totalMarksSum / marksList.length) * 10) / 10 : 0;
      newAss.passedCount = passed;
    }

    assessments.unshift(newAss);

    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: 'Prof. Raj Kumar',
      userRole: 'teacher',
      action: 'Assessment Marks Recorded',
      entity: `CAT Exam: ${title}`,
      details: `Entered scores for ${title} (${subjectName}). Class average: ${newAss.averageScore}/${newAss.maxMarks}.`
    };
    auditLogs.unshift(audit);

    res.status(201).json({ success: true, assessment: newAss });
  });

  // Record Lab Performance
  app.post('/api/lab-sessions', requireAuth(['teacher']), (req, res) => {
    const { subjectId, subjectName, classId, experimentNo, experimentTitle, date, labRecordsList } = req.body;

    const newLab: LabSession = {
      id: `labsess-${Date.now()}`,
      subjectId,
      subjectName,
      classId,
      experimentNo: Number(experimentNo) || 1,
      experimentTitle,
      date: date || new Date().toISOString().split('T')[0],
      completedCount: 0,
      totalStudents: Array.isArray(labRecordsList) ? labRecordsList.length : 40,
      avgPracticalScore: 0
    };

    let totalScoreSum = 0;
    let completed = 0;

    if (Array.isArray(labRecordsList)) {
      labRecordsList.forEach((r: any) => {
        const score = Number(r.practicalScore) || 0;
        totalScoreSum += score;
        if (r.completionStatus === 'completed') completed++;

        const recordObj: LabRecord = {
          id: `labrec-${Date.now()}-${Math.random()}`,
          labSessionId: newLab.id,
          studentId: r.studentId,
          studentName: r.studentName,
          registerNo: r.registerNo,
          attendanceStatus: r.attendanceStatus || 'present',
          completionStatus: r.completionStatus || 'completed',
          practicalScore: score,
          observationNotes: r.observationNotes
        };
        labRecords.unshift(recordObj);
      });

      newLab.completedCount = completed;
      newLab.avgPracticalScore = labRecordsList.length ? Math.round((totalScoreSum / labRecordsList.length) * 10) / 10 : 0;
    }

    labSessions.unshift(newLab);

    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: 'Prof. Raj Kumar',
      userRole: 'teacher',
      action: 'Lab Performance Recorded',
      entity: `Lab Exp #${experimentNo}: ${experimentTitle}`,
      details: `Evaluated practical experiment for ${subjectName}. Avg score: ${newLab.avgPracticalScore}/20.`
    };
    auditLogs.unshift(audit);

    res.status(201).json({ success: true, labSession: newLab });
  });

  // Admin Assignments Endpoints (HOD, Class Advisor, Subject Teacher)
  app.post('/api/admin/assign-hod', requireAuth(['admin']), (req, res) => {
    const { departmentId, hodUserId, adminName } = req.body;
    const dept = departments.find((d) => d.id === departmentId);
    const user = users.find((u) => u.id === hodUserId);

    if (!dept) return res.status(404).json({ success: false, message: 'Department not found.' });

    const hodName = user ? user.name : req.body.hodName || 'TBD';
    dept.hodName = hodName;

    if (user) {
      user.role = 'hod';
      user.departmentId = dept.id;
      user.departmentName = dept.name;
      user.title = `Head of Department (${dept.code})`;
    }

    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: adminName || 'Admin',
      userRole: 'admin',
      action: 'HOD Assigned to Department',
      entity: `Department: ${dept.name} (${dept.code})`,
      details: `Assigned ${hodName} as Head of Department for ${dept.name}.`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, department: dept, user });
  });

  app.post('/api/admin/assign-advisor', requireAuth(['admin', 'hod']), (req, res) => {
    const { classId, teacherUserId, adminName } = req.body;
    const cls = classes.find((c) => c.id === classId);
    const teacher = users.find((u) => u.id === teacherUserId);

    if (!cls) return res.status(404).json({ success: false, message: 'Class not found.' });

    const advisorName = teacher ? teacher.name : req.body.advisorName || 'TBD';
    cls.advisorName = advisorName;

    if (teacher) {
      teacher.classId = cls.id;
      teacher.className = cls.name;
    }

    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: adminName || 'Admin',
      userRole: 'admin',
      action: 'Class Advisor Assigned',
      entity: `Class: ${cls.name}`,
      details: `Assigned ${advisorName} as Class Advisor for ${cls.name}.`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, classEntity: cls, teacher });
  });

  app.post('/api/admin/assign-subject-teacher', requireAuth(['admin', 'hod']), (req, res) => {
    const { subjectId, teacherUserId, adminName } = req.body;
    const subj = subjects.find((s) => s.id === subjectId);
    const teacher = users.find((u) => u.id === teacherUserId);

    if (!subj) return res.status(404).json({ success: false, message: 'Subject not found.' });

    const teacherName = teacher ? teacher.name : req.body.teacherName || 'TBD';
    subj.teacherName = teacherName;

    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: adminName || 'Admin',
      userRole: 'admin',
      action: 'Faculty Assigned to Subject',
      entity: `Subject: ${subj.code} - ${subj.name}`,
      details: `Assigned faculty ${teacherName} to teach ${subj.code} (${subj.name}).`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, subject: subj, teacher });
  });

  // Edit Department Customization Options
  app.put('/api/admin/departments/:id', requireAuth(['admin']), (req, res) => {
    const deptId = req.params.id;
    const { name, code, accentColor, programType, studentCapacity, adminName } = req.body;
    const dept = departments.find(d => d.id === deptId);
    if (!dept) {
      return res.status(404).json({ error: 'Department not found.' });
    }
    if (name) dept.name = name;
    if (code) dept.code = code;
    if (accentColor !== undefined) dept.accentColor = accentColor;
    if (programType !== undefined) dept.programType = programType;
    if (studentCapacity !== undefined) dept.studentCapacity = studentCapacity;

    // Log audit
    const audit: AuditLog = {
      id: `audit-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userName: adminName || 'Admin',
      userRole: 'admin',
      action: 'Department Customized',
      entity: `Dept: ${dept.name}`,
      details: `Admin customized department ${dept.name} (${dept.code}). Theme: ${accentColor || 'Indigo'}, Program: ${programType || 'B.E.'}, Intake: ${studentCapacity || 60}.`
    };
    auditLogs.unshift(audit);

    res.json({ success: true, department: dept, audit });
  });

  // Admin Entity Creation (User, Department, Class, Subject)
  app.post('/api/admin/entity', requireAuth(['admin']), (req, res) => {
    const { type, payload, adminName } = req.body;
    if (type === 'user') {
      const generatedUsername = payload.username || payload.email?.split('@')[0] || `user_${Date.now().toString().slice(-4)}`;
      const generatedPassword = payload.password || 'welcome123';
      const newUser: User = {
        id: `usr-${Date.now()}`,
        username: generatedUsername,
        password: generatedPassword,
        mustChangePassword: payload.mustChangePassword !== undefined ? !!payload.mustChangePassword : true,
        name: payload.name,
        email: payload.email,
        role: payload.role || 'teacher',
        title: payload.title || 'Faculty Member',
        departmentId: payload.departmentId,
        departmentName: payload.departmentName,
        classId: payload.classId,
        className: payload.className,
        registerNo: payload.registerNo,
        avatar: payload.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
      };
      users.push(newUser);
      if (newUser.role === 'student') stats.totalStudents++;
      if (newUser.role === 'teacher') stats.totalTeachers++;

      const audit: AuditLog = {
        id: `audit-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        userName: adminName || 'Admin',
        userRole: 'admin',
        action: 'User Account Provisioned',
        entity: `User: ${newUser.name} (${newUser.username})`,
        details: `Created new ${newUser.role.toUpperCase()} account for ${newUser.name} (User ID: ${newUser.username}, Initial Password: "${newUser.password}"). Must change password on initial login: YES.`
      };
      auditLogs.unshift(audit);
      return res.status(201).json({ success: true, entity: newUser });
    }

    if (type === 'department') {
      const newDept: Department = {
        id: `dept-${Date.now()}`,
        code: payload.code,
        name: payload.name,
        hodName: payload.hodName || 'TBD',
        studentCount: Number(payload.studentCount) || 100,
        teacherCount: Number(payload.teacherCount) || 10,
        attendanceAvg: 85,
        curriculumAvg: 80,
        catAvg: 75,
        labAvg: 82,
        studentsAtRiskCount: 2,
        delayedSubjectsCount: 0,
        accentColor: payload.accentColor,
        programType: payload.programType,
        studentCapacity: payload.studentCapacity
      };
      departments.push(newDept);
      stats.totalDepartments++;

      const audit: AuditLog = {
        id: `audit-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        userName: adminName || 'Admin',
        userRole: 'admin',
        action: 'Department Provisioned',
        entity: `Dept: ${newDept.name}`,
        details: `Added new academic department ${newDept.name} (${newDept.code}).`
      };
      auditLogs.unshift(audit);
      return res.status(201).json({ success: true, entity: newDept });
    }

    if (type === 'subject') {
      const newSubj: Subject = {
        id: `subj-${Date.now()}`,
        code: payload.code,
        name: payload.name,
        departmentId: payload.departmentId || 'dept-cse',
        semester: Number(payload.semester) || 5,
        teacherId: payload.teacherId || 'teacher-1',
        teacherName: payload.teacherName || 'Prof. Raj Kumar',
        classId: payload.classId || 'class-cse-a',
        type: payload.type || 'theory',
        totalUnits: Number(payload.totalUnits) || 5,
        totalTopics: 0,
        completedTopics: 0,
        status: 'on_track',
        syllabusStatus: 'draft'
      };
      subjects.push(newSubj);
      stats.totalSubjects++;

      const audit: AuditLog = {
        id: `audit-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        userName: adminName || 'Admin',
        userRole: 'admin',
        action: 'Subject Syllabus Created',
        entity: `Subject: ${newSubj.code} - ${newSubj.name}`,
        details: `Configured new course ${newSubj.code} assigned to ${newSubj.teacherName}.`
      };
      auditLogs.unshift(audit);
      return res.status(201).json({ success: true, entity: newSubj });
    }

    if (type === 'class') {
      const newClass: ClassEntity = {
        id: `class-${Date.now()}`,
        code: payload.code || 'NEW-CLASS',
        name: payload.name || 'New Class',
        departmentId: payload.departmentId || 'dept-cse',
        year: Number(payload.year) || 1,
        semester: Number(payload.semester) || 1,
        studentCount: Number(payload.studentCount) || 40,
        advisorName: payload.advisorName || 'TBD'
      };
      classes.push(newClass);
      stats.totalClasses++;

      const audit: AuditLog = {
        id: `audit-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        userName: adminName || 'Admin',
        userRole: 'admin',
        action: 'Class Section Provisioned',
        entity: `Class: ${newClass.name}`,
        details: `Configured new class section ${newClass.name} (${newClass.code}) for Department: ${newClass.departmentId}.`
      };
      auditLogs.unshift(audit);
      return res.status(201).json({ success: true, entity: newClass });
    }

    res.status(400).json({ error: 'Unknown entity type' });
  });

  // Vite development middleware or static production serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Academic Operations System Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
