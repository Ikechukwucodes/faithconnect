import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertPatientSchema, insertPsychologistSchema, insertApplicationSchema, insertSessionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check if user has patient or psychologist profile
      const patient = await storage.getPatient(userId);
      const psychologist = await storage.getPsychologist(userId);
      
      res.json({
        ...user,
        profile: patient ? { type: 'patient', ...patient } : psychologist ? { type: 'psychologist', ...psychologist } : null
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Patient routes
  app.post("/api/patients", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patientData = insertPatientSchema.parse({ ...req.body, userId });
      
      const existingPatient = await storage.getPatient(userId);
      let patient;
      
      if (existingPatient) {
        patient = await storage.updatePatient(userId, patientData);
      } else {
        patient = await storage.createPatient(patientData);
      }
      
      res.json(patient);
    } catch (error) {
      console.error("Error creating/updating patient:", error);
      res.status(400).json({ message: "Failed to create/update patient profile" });
    }
  });

  app.get("/api/patients/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patient = await storage.getPatient(userId);
      res.json(patient);
    } catch (error) {
      console.error("Error fetching patient profile:", error);
      res.status(500).json({ message: "Failed to fetch patient profile" });
    }
  });

  // Psychologist routes
  app.post("/api/psychologists", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const psychologistData = insertPsychologistSchema.parse({ ...req.body, userId });
      
      const existingPsychologist = await storage.getPsychologist(userId);
      let psychologist;
      
      if (existingPsychologist) {
        psychologist = await storage.updatePsychologist(userId, psychologistData);
      } else {
        psychologist = await storage.createPsychologist(psychologistData);
      }
      
      res.json(psychologist);
    } catch (error) {
      console.error("Error creating/updating psychologist:", error);
      res.status(400).json({ message: "Failed to create/update psychologist profile" });
    }
  });

  app.get("/api/psychologists", async (req, res) => {
    try {
      const psychologists = await storage.getVerifiedPsychologists();
      res.json(psychologists);
    } catch (error) {
      console.error("Error fetching psychologists:", error);
      res.status(500).json({ message: "Failed to fetch psychologists" });
    }
  });

  app.get("/api/psychologists/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const psychologist = await storage.getPsychologist(userId);
      res.json(psychologist);
    } catch (error) {
      console.error("Error fetching psychologist profile:", error);
      res.status(500).json({ message: "Failed to fetch psychologist profile" });
    }
  });

  // Application routes
  app.post("/api/applications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const psychologist = await storage.getPsychologist(userId);
      
      if (!psychologist) {
        return res.status(400).json({ message: "Psychologist profile required" });
      }
      
      const applicationData = insertApplicationSchema.parse({ 
        ...req.body, 
        psychologistId: psychologist.id 
      });
      
      const application = await storage.createApplication(applicationData);
      res.json(application);
    } catch (error) {
      console.error("Error creating application:", error);
      res.status(400).json({ message: "Failed to create application" });
    }
  });

  app.get("/api/applications/pending", isAuthenticated, async (req: any, res) => {
    try {
      // This should be admin-only in production
      const applications = await storage.getPendingApplications();
      res.json(applications);
    } catch (error) {
      console.error("Error fetching pending applications:", error);
      res.status(500).json({ message: "Failed to fetch pending applications" });
    }
  });

  app.patch("/api/applications/:id/status", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status, adminNotes } = req.body;
      const reviewedBy = req.user.claims.sub;
      
      const application = await storage.updateApplicationStatus(id, status, adminNotes, reviewedBy);
      
      // If approved, update psychologist verification status
      if (status === 'approved') {
        const psychologist = await storage.getPsychologistById(application.psychologistId);
        if (psychologist) {
          await storage.updatePsychologist(psychologist.userId, { isVerified: true });
        }
      }
      
      res.json(application);
    } catch (error) {
      console.error("Error updating application status:", error);
      res.status(400).json({ message: "Failed to update application status" });
    }
  });

  // Session routes
  app.post("/api/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patient = await storage.getPatient(userId);
      
      if (!patient) {
        return res.status(400).json({ message: "Patient profile required" });
      }
      
      const sessionData = insertSessionSchema.parse({ 
        ...req.body, 
        patientId: patient.id 
      });
      
      const session = await storage.createSession(sessionData);
      res.json(session);
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(400).json({ message: "Failed to create session" });
    }
  });

  app.get("/api/sessions/patient", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patient = await storage.getPatient(userId);
      
      if (!patient) {
        return res.status(400).json({ message: "Patient profile required" });
      }
      
      const sessions = await storage.getSessionsByPatient(patient.id);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching patient sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.get("/api/sessions/psychologist", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const psychologist = await storage.getPsychologist(userId);
      
      if (!psychologist) {
        return res.status(400).json({ message: "Psychologist profile required" });
      }
      
      const sessions = await storage.getSessionsByPsychologist(psychologist.id);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching psychologist sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
