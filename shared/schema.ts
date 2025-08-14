import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enums
export const userRoleEnum = pgEnum('user_role', ['patient', 'psychologist', 'admin']);
export const applicationStatusEnum = pgEnum('application_status', ['pending', 'approved', 'rejected']);
export const sessionTypeEnum = pgEnum('session_type', ['video', 'audio', 'text']);
export const sessionStatusEnum = pgEnum('session_status', ['scheduled', 'in_progress', 'completed', 'cancelled']);

// Patient profiles
export const patients = pgTable("patients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  previousTherapyExperience: varchar("previous_therapy_experience"),
  primaryConcerns: varchar("primary_concerns"),
  additionalInformation: text("additional_information"),
  consentGiven: boolean("consent_given").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Psychologist profiles
export const psychologists = pgTable("psychologists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  licenseNumber: varchar("license_number"),
  specialization: varchar("specialization"),
  yearsExperience: integer("years_experience"),
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }),
  bio: text("bio"),
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Psychologist applications
export const psychologistApplications = pgTable("psychologist_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  psychologistId: varchar("psychologist_id").notNull().references(() => psychologists.id),
  licenseDocuments: text("license_documents"), // JSON array of file URLs
  statementOfFaith: text("statement_of_faith"),
  biblicalCounselingScenario: text("biblical_counseling_scenario"),
  status: applicationStatusEnum("status").default('pending'),
  adminNotes: text("admin_notes"),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Sessions
export const sessions_table = pgTable("sessions_table", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").notNull().references(() => patients.id),
  psychologistId: varchar("psychologist_id").notNull().references(() => psychologists.id),
  scheduledAt: timestamp("scheduled_at").notNull(),
  duration: integer("duration").default(60), // minutes
  type: sessionTypeEnum("type").default('video'),
  status: sessionStatusEnum("status").default('scheduled'),
  amount: decimal("amount", { precision: 10, scale: 2 }),
  paymentId: varchar("payment_id"),
  notes: text("notes"),
  rating: integer("rating"), // 1-5 stars
  feedback: text("feedback"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Psychologist availability
export const availability = pgTable("availability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  psychologistId: varchar("psychologist_id").notNull().references(() => psychologists.id),
  dayOfWeek: integer("day_of_week").notNull(), // 0-6 (Sunday-Saturday)
  startTime: varchar("start_time").notNull(), // HH:MM format
  endTime: varchar("end_time").notNull(), // HH:MM format
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  patient: one(patients, {
    fields: [users.id],
    references: [patients.userId],
  }),
  psychologist: one(psychologists, {
    fields: [users.id],
    references: [psychologists.userId],
  }),
}));

export const patientsRelations = relations(patients, ({ one, many }) => ({
  user: one(users, {
    fields: [patients.userId],
    references: [users.id],
  }),
  sessions: many(sessions_table),
}));

export const psychologistsRelations = relations(psychologists, ({ one, many }) => ({
  user: one(users, {
    fields: [psychologists.userId],
    references: [users.id],
  }),
  sessions: many(sessions_table),
  applications: many(psychologistApplications),
  availability: many(availability),
}));

export const sessionsRelations = relations(sessions_table, ({ one }) => ({
  patient: one(patients, {
    fields: [sessions_table.patientId],
    references: [patients.id],
  }),
  psychologist: one(psychologists, {
    fields: [sessions_table.psychologistId],
    references: [psychologists.id],
  }),
}));

export const applicationsRelations = relations(psychologistApplications, ({ one }) => ({
  psychologist: one(psychologists, {
    fields: [psychologistApplications.psychologistId],
    references: [psychologists.id],
  }),
  reviewer: one(users, {
    fields: [psychologistApplications.reviewedBy],
    references: [users.id],
  }),
}));

export const availabilityRelations = relations(availability, ({ one }) => ({
  psychologist: one(psychologists, {
    fields: [availability.psychologistId],
    references: [psychologists.id],
  }),
}));

// Insert schemas
export const insertPatientSchema = createInsertSchema(patients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPsychologistSchema = createInsertSchema(psychologists).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  isVerified: true,
});

export const insertApplicationSchema = createInsertSchema(psychologistApplications).omit({
  id: true,
  status: true,
  reviewedAt: true,
  reviewedBy: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSessionSchema = createInsertSchema(sessions_table).omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAvailabilitySchema = createInsertSchema(availability).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Patient = typeof patients.$inferSelect;
export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type Psychologist = typeof psychologists.$inferSelect;
export type InsertPsychologist = z.infer<typeof insertPsychologistSchema>;
export type PsychologistApplication = typeof psychologistApplications.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Session = typeof sessions_table.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Availability = typeof availability.$inferSelect;
export type InsertAvailability = z.infer<typeof insertAvailabilitySchema>;
