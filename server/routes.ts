import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // --- Reference Data Routes ---
  const refTypes = [
    { route: api.assetTypes, getter: storage.getAssetTypes.bind(storage), creator: storage.createAssetType.bind(storage) },
    { route: api.categories, getter: storage.getCategories.bind(storage), creator: storage.createCategory.bind(storage) },
    { route: api.subCategories, getter: storage.getSubCategories.bind(storage), creator: storage.createSubCategory.bind(storage) },
    { route: api.departments, getter: storage.getDepartments.bind(storage), creator: storage.createDepartment.bind(storage) },
    { route: api.locations, getter: storage.getLocations.bind(storage), creator: storage.createLocation.bind(storage) },
    { route: api.makes, getter: storage.getMakes.bind(storage), creator: storage.createMake.bind(storage) },
    { route: api.models, getter: storage.getModels.bind(storage), creator: storage.createModel.bind(storage) },
    { route: api.suppliers, getter: storage.getSuppliers.bind(storage), creator: storage.createSupplier.bind(storage) },
    { route: api.statuses, getter: storage.getStatuses.bind(storage), creator: storage.createStatus.bind(storage) },
  ];

  refTypes.forEach(({ route, getter, creator }) => {
    app.get(route.list.path, async (req, res) => {
      const items = await getter();
      res.json(items);
    });
    
    app.post(route.create.path, async (req, res) => {
      try {
        const input = route.create.input.parse(req.body);
        // @ts-ignore
        const item = await creator(input);
        res.status(201).json(item);
      } catch (err) {
        if (err instanceof z.ZodError) {
          res.status(400).json({ message: err.errors[0].message });
        } else {
          res.status(500).json({ message: "Internal Server Error" });
        }
      }
    });
  });

  // --- Asset Routes ---
  app.get(api.assets.list.path, async (req, res) => {
    const params = api.assets.list.input?.parse(req.query);
    const assets = await storage.getAssets(params);
    res.json(assets);
  });

  app.get(api.assets.get.path, async (req, res) => {
    const asset = await storage.getAsset(Number(req.params.id));
    if (!asset) return res.status(404).json({ message: "Asset not found" });
    res.json(asset);
  });

  app.post(api.assets.create.path, async (req, res) => {
    try {
      const input = api.assets.create.input.parse(req.body);
      const asset = await storage.createAsset(input);
      // Log creation history
      await storage.addAssetHistory({
        assetId: asset.id,
        action: "CREATED",
        details: "Initial creation",
        changedBy: "System"
      });
      res.status(201).json(asset);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.put(api.assets.update.path, async (req, res) => {
    try {
      const input = api.assets.update.input.parse(req.body);
      const asset = await storage.updateAsset(Number(req.params.id), input);
      await storage.addAssetHistory({
        assetId: asset.id,
        action: "UPDATED",
        details: "Asset details updated",
        changedBy: "System"
      });
      res.json(asset);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.delete(api.assets.delete.path, async (req, res) => {
    await storage.deleteAsset(Number(req.params.id));
    res.status(204).send();
  });

  // --- Lifecycle Routes ---
  app.post(api.assets.retire.path, async (req, res) => {
    const { reason } = req.body;
    // Find "Retired" status or create/use fallback
    const allStatuses = await storage.getStatuses();
    let retiredStatus = allStatuses.find(s => s.name === "Retired");
    
    // Fallback if status doesn't exist (seed data should handle this usually)
    if (!retiredStatus) {
      retiredStatus = await storage.createStatus({ name: "Retired", color: "#666666" });
    }

    const asset = await storage.updateAsset(Number(req.params.id), { statusId: retiredStatus.id });
    await storage.addAssetHistory({
      assetId: asset.id,
      action: "RETIRED",
      details: reason,
      changedBy: "System"
    });
    res.json(asset);
  });

  app.post(api.assets.scrap.path, async (req, res) => {
    const { reason } = req.body;
    const allStatuses = await storage.getStatuses();
    let scrapStatus = allStatuses.find(s => s.name === "Scrapped");
    if (!scrapStatus) {
      scrapStatus = await storage.createStatus({ name: "Scrapped", color: "#000000" });
    }

    const asset = await storage.updateAsset(Number(req.params.id), { statusId: scrapStatus.id });
    await storage.addAssetHistory({
      assetId: asset.id,
      action: "SCRAPPED",
      details: reason,
      changedBy: "System"
    });
    res.json(asset);
  });

  app.post(api.assets.lostStolen.path, async (req, res) => {
    const { details, type } = req.body;
    const statusName = type === 'lost' ? 'Lost' : 'Stolen';
    const allStatuses = await storage.getStatuses();
    let status = allStatuses.find(s => s.name === statusName);
    if (!status) {
      status = await storage.createStatus({ name: statusName, color: "#ff0000" });
    }

    const asset = await storage.updateAsset(Number(req.params.id), { statusId: status.id });
    await storage.addAssetHistory({
      assetId: asset.id,
      action: type.toUpperCase(),
      details: details,
      changedBy: "System"
    });
    res.json(asset);
  });

  // --- Dashboard ---
  app.get(api.dashboard.stats.path, async (req, res) => {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });

  // --- Planning ---
  app.get(api.planning.assessments.list.path, async (req, res) => {
    const assessments = await storage.getNeedAssessments();
    res.json(assessments);
  });

  app.post(api.planning.assessments.create.path, async (req, res) => {
    try {
      const input = api.planning.assessments.create.input.parse(req.body);
      const assessment = await storage.createNeedAssessment(input);
      res.status(201).json(assessment);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get(api.planning.requests.list.path, async (req, res) => {
    const requests = await storage.getAssetRequests();
    res.json(requests);
  });

  app.post(api.planning.requests.create.path, async (req, res) => {
    try {
      const input = api.planning.requests.create.input.parse(req.body);
      const request = await storage.createAssetRequest(input);
      res.status(201).json(request);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.planning.requests.bulk.path, async (req, res) => {
    try {
      const inputs = api.planning.requests.bulk.input.parse(req.body);
      const results = [];
      for (const input of inputs) {
        results.push(await storage.createAssetRequest(input));
      }
      res.status(201).json(results);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  return httpServer;
}
