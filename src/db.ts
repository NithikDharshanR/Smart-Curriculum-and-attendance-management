import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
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
} from './mockData.js';
import { User, Department, ClassEntity, Subject, Topic, AcademicSession, NotesItem, Activity, ActivitySubmission, Assessment, AssessmentMark, LabSession, LabRecord, StudentProfile, AuditLog } from './types.js';

// Resolve DB directory path compatibly under both ESM (development) and CommonJS (bundled production)
let DB_DIR = process.env.DB_DIR || '';
if (!DB_DIR) {
  try {
    // ESM detection
    if (typeof import.meta !== 'undefined' && import.meta.url) {
      const filename = fileURLToPath(import.meta.url);
      DB_DIR = path.join(path.dirname(filename), '../data');
    } else {
      DB_DIR = path.join(__dirname, '../data');
    }
  } catch (e) {
    DB_DIR = path.join(process.cwd(), 'data');
  }
}

const DB_FILE = process.env.DB_PATH || path.join(DB_DIR, 'db.json');
const BACKUP_FILE = process.env.DB_BACKUP_PATH || path.join(path.dirname(DB_FILE), 'db.bak');

interface DatabaseSchema {
  users: User[];
  departments: Department[];
  classes: ClassEntity[];
  subjects: Subject[];
  topics: Topic[];
  sessions: AcademicSession[];
  notes: NotesItem[];
  activities: Activity[];
  submissions: ActivitySubmission[];
  assessments: Assessment[];
  assessmentMarks: AssessmentMark[];
  labSessions: LabSession[];
  labRecords: LabRecord[];
  studentProfiles: StudentProfile[];
  auditLogs: AuditLog[];
  academicCalendar: any;
  stats: any;
}

class DatabaseManager {
  private data!: DatabaseSchema;
  private inTransaction = false;
  private transactionBackup: string | null = null;

  constructor() {
    this.init();
  }

  private init() {
    try {
      const dbDirToCreate = path.dirname(DB_FILE);
      if (!fs.existsSync(dbDirToCreate)) {
        fs.mkdirSync(dbDirToCreate, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
      } else {
        // Seed database
        this.data = {
          users: INITIAL_USERS,
          departments: INITIAL_DEPARTMENTS,
          classes: INITIAL_CLASSES,
          subjects: INITIAL_SUBJECTS,
          topics: INITIAL_TOPICS,
          sessions: INITIAL_SESSIONS,
          notes: INITIAL_NOTES,
          activities: INITIAL_ACTIVITIES,
          submissions: INITIAL_SUBMISSIONS,
          assessments: INITIAL_ASSESSMENTS,
          assessmentMarks: INITIAL_ASSESSMENT_MARKS,
          labSessions: INITIAL_LAB_SESSIONS,
          labRecords: INITIAL_LAB_RECORDS,
          studentProfiles: INITIAL_STUDENT_PROFILES,
          auditLogs: INITIAL_AUDIT_LOGS,
          academicCalendar: {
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
          },
          stats: INITIAL_SYSTEM_STATS
        };
        this.save();
      }
    } catch (e) {
      console.error('Database initialization failed. Reverting to backups...', e);
      if (fs.existsSync(BACKUP_FILE)) {
        const raw = fs.readFileSync(BACKUP_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        fs.writeFileSync(DB_FILE, raw, 'utf-8');
      } else {
        throw new Error('Fatal: database could not be loaded or initialized.');
      }
    }
  }

  private save() {
    try {
      const raw = JSON.stringify(this.data, null, 2);
      // Create backup before overwriting
      if (fs.existsSync(DB_FILE)) {
        fs.copyFileSync(DB_FILE, BACKUP_FILE);
      }
      
      // Atomic write using temp file
      const tempFile = `${DB_FILE}.tmp`;
      fs.writeFileSync(tempFile, raw, 'utf-8');
      fs.renameSync(tempFile, DB_FILE);
    } catch (e) {
      console.error('Database write failed!', e);
      throw e;
    }
  }

  // Transactions
  public beginTransaction() {
    if (this.inTransaction) return;
    this.inTransaction = true;
    this.transactionBackup = JSON.stringify(this.data);
  }

  public commit() {
    if (!this.inTransaction) return;
    this.save();
    this.inTransaction = false;
    this.transactionBackup = null;
  }

  public rollback() {
    if (!this.inTransaction || !this.transactionBackup) return;
    this.data = JSON.parse(this.transactionBackup);
    this.inTransaction = false;
    this.transactionBackup = null;
  }

  // Generic Query Helpers
  public getTable<T extends keyof DatabaseSchema>(table: T): DatabaseSchema[T] {
    return this.data[table];
  }

  public find<T extends keyof DatabaseSchema>(table: T, predicate: (item: any) => boolean): any {
    const list = this.getTable(table) as any[];
    return list.find((item) => !item.deletedAt && predicate(item));
  }

  public filter<T extends keyof DatabaseSchema>(table: T, predicate: (item: any) => boolean): any[] {
    const list = this.getTable(table) as any[];
    return list.filter((item) => !item.deletedAt && predicate(item));
  }

  public insert<T extends keyof DatabaseSchema>(table: T, record: any): any {
    // Perform relational verification checks
    this.validateRecord(table, record);
    
    const list = this.getTable(table) as any[];
    list.push(record);
    if (!this.inTransaction) this.save();
    return record;
  }

  public update<T extends keyof DatabaseSchema>(table: T, id: string, payload: any): any {
    const list = this.getTable(table) as any[];
    const index = list.findIndex((item) => item.id === id && !item.deletedAt);
    if (index === -1) {
      throw new Error(`Record with ID ${id} not found in table ${table}`);
    }

    const updatedRecord = { ...list[index], ...payload, updatedAt: new Date().toISOString() };
    this.validateRecord(table, updatedRecord);

    list[index] = updatedRecord;
    if (!this.inTransaction) this.save();
    return updatedRecord;
  }

  public delete<T extends keyof DatabaseSchema>(table: T, id: string): boolean {
    const list = this.getTable(table) as any[];
    const index = list.findIndex((item) => item.id === id && !item.deletedAt);
    if (index === -1) return false;

    // Soft delete
    list[index].deletedAt = new Date().toISOString();
    if (!this.inTransaction) this.save();
    return true;
  }

  // Config accessors
  public getCalendar() {
    return this.data.academicCalendar;
  }

  public updateCalendar(payload: any) {
    this.data.academicCalendar = { ...this.data.academicCalendar, ...payload };
    this.save();
    return this.data.academicCalendar;
  }

  public getStats() {
    return this.data.stats;
  }

  public updateStats(payload: any) {
    this.data.stats = { ...this.data.stats, ...payload };
    this.save();
    return this.data.stats;
  }

  // Relational Validation Check
  private validateRecord(table: string, record: any) {
    // 1. Verify User relationships
    if (table === 'users') {
      if (record.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) {
        throw new Error('Validation Error: Invalid email format.');
      }
      if (record.username && record.username.length < 3) {
        throw new Error('Validation Error: Username must be at least 3 characters.');
      }
    }

    // 2. Verify HOD allocations and departments
    if (table === 'departments') {
      if (!record.code || !record.name) {
        throw new Error('Validation Error: Department code and name are required.');
      }
    }

    // 3. Classes belong to departments
    if (table === 'classes') {
      if (record.departmentId) {
        const deptExists = this.find('departments', (d) => d.id === record.departmentId);
        if (!deptExists) {
          throw new Error(`Referential Integrity Error: Department ID ${record.departmentId} does not exist.`);
        }
      }
    }

    // 4. Subjects belong to departments
    if (table === 'subjects') {
      if (record.departmentId) {
        const deptExists = this.find('departments', (d) => d.id === record.departmentId);
        if (!deptExists) {
          throw new Error(`Referential Integrity Error: Department ID ${record.departmentId} does not exist.`);
        }
      }
    }
  }
}

export const db = new DatabaseManager();
