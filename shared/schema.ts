import { pgTable, text, serial, integer, boolean, timestamp, date, decimal } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Reference Data Tables
export const assetTypes = pgTable("asset_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  assetTypeId: integer("asset_type_id").references(() => assetTypes.id),
});

export const subCategories = pgTable("sub_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  categoryId: integer("category_id").references(() => categories.id),
});

export const departments = pgTable("departments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  code: text("code"),
});

export const locations = pgTable("locations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  address: text("address"),
});

export const makes = pgTable("makes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
});

export const models = pgTable("models", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  makeId: integer("make_id").references(() => makes.id),
});

export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  contactPerson: text("contact_person"),
  email: text("email"),
  phone: text("phone"),
});

export const statuses = pgTable("statuses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(), // e.g. In Use, In Stock, Retired, Lost/Stolen, Scrapped
  color: text("color").default("#000000"),
});

// --- NEW: Planning & Request Tables ---

export const needAssessments = pgTable("need_assessments", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  departmentId: integer("department_id").references(() => departments.id),
  priority: text("priority").notNull().default("medium"), // low, medium, high
  status: text("status").notNull().default("draft"), // draft, submitted, approved, rejected
  requestedDate: timestamp("requested_date").defaultNow(),
});

export const assetRequests = pgTable("asset_requests", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  assetTypeId: integer("asset_type_id").references(() => assetTypes.id),
  quantity: integer("quantity").notNull().default(1),
  status: text("status").notNull().default("pending"), // pending, partial, completed, cancelled
  priority: text("priority").notNull().default("medium"),
  requestedBy: text("requested_by"),
  requestedDate: timestamp("requested_date").defaultNow(),
});

// Main Asset Table
export const assets = pgTable("assets", {
  id: serial("id").primaryKey(),
  tagNumber: text("tag_number").notNull().unique(),
  serialNumber: text("serial_number"),
  name: text("name").notNull(),
  description: text("description"),
  
  // Foreign Keys
  assetTypeId: integer("asset_type_id").references(() => assetTypes.id),
  categoryId: integer("category_id").references(() => categories.id),
  subCategoryId: integer("sub_category_id").references(() => subCategories.id),
  makeId: integer("make_id").references(() => makes.id),
  modelId: integer("model_id").references(() => models.id),
  supplierId: integer("supplier_id").references(() => suppliers.id),
  locationId: integer("location_id").references(() => locations.id),
  departmentId: integer("department_id").references(() => departments.id),
  statusId: integer("status_id").references(() => statuses.id),

  // Financials
  purchaseDate: date("purchase_date"),
  purchaseCost: decimal("purchase_cost", { precision: 10, scale: 2 }),
  poNumber: text("po_number"),
  invoiceNumber: text("invoice_number"),
  warrantyExpiry: date("warranty_expiry"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Asset Lifecycle History
export const assetHistory = pgTable("asset_history", {
  id: serial("id").primaryKey(),
  assetId: integer("asset_id").references(() => assets.id).notNull(),
  action: text("action").notNull(), // e.g., STATUS_CHANGE, ASSIGNMENT, MAINTENANCE
  details: text("details"),
  changedBy: text("changed_by"),
  date: timestamp("date").defaultNow(),
});

// Schemas
export const insertAssetTypeSchema = createInsertSchema(assetTypes);
export const insertCategorySchema = createInsertSchema(categories);
export const insertSubCategorySchema = createInsertSchema(subCategories);
export const insertDepartmentSchema = createInsertSchema(departments);
export const insertLocationSchema = createInsertSchema(locations);
export const insertMakeSchema = createInsertSchema(makes);
export const insertModelSchema = createInsertSchema(models);
export const insertSupplierSchema = createInsertSchema(suppliers);
export const insertStatusSchema = createInsertSchema(statuses);
export const insertAssetSchema = createInsertSchema(assets);
export const insertAssetHistorySchema = createInsertSchema(assetHistory);
export const insertNeedAssessmentSchema = createInsertSchema(needAssessments);
export const insertAssetRequestSchema = createInsertSchema(assetRequests);

// Types
export type AssetType = typeof assetTypes.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type SubCategory = typeof subCategories.$inferSelect;
export type Department = typeof departments.$inferSelect;
export type Location = typeof locations.$inferSelect;
export type Make = typeof makes.$inferSelect;
export type Model = typeof models.$inferSelect;
export type Supplier = typeof suppliers.$inferSelect;
export type Status = typeof statuses.$inferSelect;
export type Asset = typeof assets.$inferSelect;
export type AssetHistory = typeof assetHistory.$inferSelect;
export type NeedAssessment = typeof needAssessments.$inferSelect;
export type AssetRequest = typeof assetRequests.$inferSelect;
