import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { computeScoreRequestSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Get all boundaries
  app.get("/api/boundaries", async (req, res) => {
    try {
      const boundaries = await storage.getBoundaries();
      res.json(boundaries);
    } catch (error) {
      console.error("Error fetching boundaries:", error);
      res.status(500).json({ error: "Failed to fetch boundaries" });
    }
  });

  // Get single boundary
  app.get("/api/boundaries/:id", async (req, res) => {
    try {
      const boundary = await storage.getBoundary(req.params.id);
      if (!boundary) {
        return res.status(404).json({ error: "Boundary not found" });
      }
      res.json(boundary);
    } catch (error) {
      console.error("Error fetching boundary:", error);
      res.status(500).json({ error: "Failed to fetch boundary" });
    }
  });

  // Get data layers for a boundary
  app.get("/api/layers/:boundaryId", async (req, res) => {
    try {
      const layers = await storage.getDataLayers(req.params.boundaryId);
      res.json(layers);
    } catch (error) {
      console.error("Error fetching layers:", error);
      res.status(500).json({ error: "Failed to fetch layers" });
    }
  });

  // Also support without boundaryId for default LIC
  app.get("/api/layers", async (req, res) => {
    try {
      const layers = await storage.getDataLayers("lic");
      res.json(layers);
    } catch (error) {
      console.error("Error fetching layers:", error);
      res.status(500).json({ error: "Failed to fetch layers" });
    }
  });

  // Compute suitability scores
  app.post("/api/compute", async (req, res) => {
    try {
      const parseResult = computeScoreRequestSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          error: "Invalid request", 
          details: parseResult.error.issues 
        });
      }

      const { boundaryId, resolution, conditions } = parseResult.data;
      
      const boundary = await storage.getBoundary(boundaryId);
      if (!boundary) {
        return res.status(404).json({ error: "Boundary not found" });
      }

      const cells = await storage.computeScores(boundaryId, resolution, conditions);

      res.json({
        cells,
        boundary,
        computedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Error computing scores:", error);
      res.status(500).json({ error: "Failed to compute scores" });
    }
  });

  return httpServer;
}
