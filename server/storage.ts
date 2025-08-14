import {
  users,
  patients,
  psychologists,
  psychologistApplications,
  sessions_table,
  availability,
  type User,
  type UpsertUser,
  type Patient,
  type InsertPatient,
  type Psychologist,
  type InsertPsychologist,
  type PsychologistApplication,
  type InsertApplication,
  type Session,
  type InsertSession,
  type Availability,
  type InsertAvailability,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Patient operations
  getPatient(userId: string): Promise<Patient | undefined>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(userId: string, patient: Partial<InsertPatient>): Promise<Patient>;
  
  // Psychologist operations
  getPsychologist(userId: string): Promise<Psychologist | undefined>;
  getPsychologistById(id: string): Promise<Psychologist | undefined>;
  createPsychologist(psychologist: InsertPsychologist): Promise<Psychologist>;
  updatePsychologist(userId: string, psychologist: Partial<InsertPsychologist>): Promise<Psychologist>;
  getVerifiedPsychologists(): Promise<Psychologist[]>;
  
  // Application operations
  createApplication(application: InsertApplication): Promise<PsychologistApplication>;
  getApplicationByPsychologist(psychologistId: string): Promise<PsychologistApplication | undefined>;
  getPendingApplications(): Promise<PsychologistApplication[]>;
  updateApplicationStatus(id: string, status: 'pending' | 'approved' | 'rejected', adminNotes?: string, reviewedBy?: string): Promise<PsychologistApplication>;
  
  // Session operations
  createSession(session: InsertSession): Promise<Session>;
  getSessionsByPatient(patientId: string): Promise<Session[]>;
  getSessionsByPsychologist(psychologistId: string): Promise<Session[]>;
  updateSession(id: string, session: Partial<InsertSession>): Promise<Session>;
  
  // Availability operations
  createAvailability(availability: InsertAvailability): Promise<Availability>;
  getAvailabilityByPsychologist(psychologistId: string): Promise<Availability[]>;
  updateAvailability(id: string, availability: Partial<InsertAvailability>): Promise<Availability>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Patient operations
  async getPatient(userId: string): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.userId, userId));
    return patient;
  }

  async createPatient(patient: InsertPatient): Promise<Patient> {
    const [newPatient] = await db.insert(patients).values(patient).returning();
    return newPatient;
  }

  async updatePatient(userId: string, patient: Partial<InsertPatient>): Promise<Patient> {
    const [updatedPatient] = await db
      .update(patients)
      .set({ ...patient, updatedAt: new Date() })
      .where(eq(patients.userId, userId))
      .returning();
    return updatedPatient;
  }

  // Psychologist operations
  async getPsychologist(userId: string): Promise<Psychologist | undefined> {
    const [psychologist] = await db.select().from(psychologists).where(eq(psychologists.userId, userId));
    return psychologist;
  }

  async getPsychologistById(id: string): Promise<Psychologist | undefined> {
    const [psychologist] = await db.select().from(psychologists).where(eq(psychologists.id, id));
    return psychologist;
  }

  async createPsychologist(psychologist: InsertPsychologist): Promise<Psychologist> {
    const [newPsychologist] = await db.insert(psychologists).values(psychologist).returning();
    return newPsychologist;
  }

  async updatePsychologist(userId: string, psychologist: Partial<InsertPsychologist>): Promise<Psychologist> {
    const [updatedPsychologist] = await db
      .update(psychologists)
      .set({ ...psychologist, updatedAt: new Date() })
      .where(eq(psychologists.userId, userId))
      .returning();
    return updatedPsychologist;
  }

  async getVerifiedPsychologists(): Promise<Psychologist[]> {
    return await db.select().from(psychologists).where(eq(psychologists.isVerified, true)).orderBy(asc(psychologists.createdAt));
  }

  // Application operations
  async createApplication(application: InsertApplication): Promise<PsychologistApplication> {
    const [newApplication] = await db.insert(psychologistApplications).values(application).returning();
    return newApplication;
  }

  async getApplicationByPsychologist(psychologistId: string): Promise<PsychologistApplication | undefined> {
    const [application] = await db.select().from(psychologistApplications).where(eq(psychologistApplications.psychologistId, psychologistId));
    return application;
  }

  async getPendingApplications(): Promise<PsychologistApplication[]> {
    return await db.select().from(psychologistApplications).where(eq(psychologistApplications.status, 'pending')).orderBy(desc(psychologistApplications.createdAt));
  }

  async updateApplicationStatus(id: string, status: 'pending' | 'approved' | 'rejected', adminNotes?: string, reviewedBy?: string): Promise<PsychologistApplication> {
    const [updatedApplication] = await db
      .update(psychologistApplications)
      .set({
        status,
        adminNotes,
        reviewedBy,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(psychologistApplications.id, id))
      .returning();
    return updatedApplication;
  }

  // Session operations
  async createSession(session: InsertSession): Promise<Session> {
    const [newSession] = await db.insert(sessions_table).values(session).returning();
    return newSession;
  }

  async getSessionsByPatient(patientId: string): Promise<Session[]> {
    return await db.select().from(sessions_table).where(eq(sessions_table.patientId, patientId)).orderBy(desc(sessions_table.scheduledAt));
  }

  async getSessionsByPsychologist(psychologistId: string): Promise<Session[]> {
    return await db.select().from(sessions_table).where(eq(sessions_table.psychologistId, psychologistId)).orderBy(desc(sessions_table.scheduledAt));
  }

  async updateSession(id: string, session: Partial<InsertSession>): Promise<Session> {
    const [updatedSession] = await db
      .update(sessions_table)
      .set({ ...session, updatedAt: new Date() })
      .where(eq(sessions_table.id, id))
      .returning();
    return updatedSession;
  }

  // Availability operations
  async createAvailability(availability: InsertAvailability): Promise<Availability> {
    const [newAvailability] = await db.insert(availability).values(availability).returning();
    return newAvailability;
  }

  async getAvailabilityByPsychologist(psychologistId: string): Promise<Availability[]> {
    return await db.select().from(availability).where(and(eq(availability.psychologistId, psychologistId), eq(availability.isActive, true))).orderBy(asc(availability.dayOfWeek), asc(availability.startTime));
  }

  async updateAvailability(id: string, availabilityData: Partial<InsertAvailability>): Promise<Availability> {
    const [updatedAvailability] = await db
      .update(availability)
      .set(availabilityData)
      .where(eq(availability.id, id))
      .returning();
    return updatedAvailability;
  }
}

export const storage = new DatabaseStorage();
