import { 
  Asset, InsertAsset, 
  AssetType, InsertAssetType,
  Category, InsertCategory,
  SubCategory, InsertSubCategory,
  Department, InsertDepartment,
  Location, InsertLocation,
  Make, InsertMake,
  Model, InsertModel,
  Supplier, InsertSupplier,
  Status, InsertStatus,
  AssetHistory, InsertAssetHistory,
  assets, assetTypes, categories, subCategories, departments, 
  locations, makes, models, suppliers, statuses, assetHistory
} from "@shared/schema";
import { db } from "./db";
import { eq, ilike, sql, desc } from "drizzle-orm";

export interface IStorage {
  // Reference Data
  getAssetTypes(): Promise<AssetType[]>;
  createAssetType(item: InsertAssetType): Promise<AssetType>;

  getCategories(): Promise<Category[]>;
  createCategory(item: InsertCategory): Promise<Category>;

  getSubCategories(): Promise<SubCategory[]>;
  createSubCategory(item: InsertSubCategory): Promise<SubCategory>;

  getDepartments(): Promise<Department[]>;
  createDepartment(item: InsertDepartment): Promise<Department>;

  getLocations(): Promise<Location[]>;
  createLocation(item: InsertLocation): Promise<Location>;

  getMakes(): Promise<Make[]>;
  createMake(item: InsertMake): Promise<Make>;

  getModels(): Promise<Model[]>;
  createModel(item: InsertModel): Promise<Model>;

  getSuppliers(): Promise<Supplier[]>;
  createSupplier(item: InsertSupplier): Promise<Supplier>;

  getStatuses(): Promise<Status[]>;
  createStatus(item: InsertStatus): Promise<Status>;

  // Assets
  getAssets(params?: { search?: string, statusId?: number, typeId?: number }): Promise<Asset[]>;
  getAsset(id: number): Promise<Asset | undefined>;
  createAsset(item: InsertAsset): Promise<Asset>;
  updateAsset(id: number, item: Partial<InsertAsset>): Promise<Asset>;
  deleteAsset(id: number): Promise<void>;

  // Lifecycle
  addAssetHistory(item: InsertAssetHistory): Promise<AssetHistory>;
  getAssetHistory(assetId: number): Promise<AssetHistory[]>;
  
  // Dashboard
  getDashboardStats(): Promise<{
    totalAssets: number;
    totalValue: number;
    byStatus: Record<string, number>;
    byType: Record<string, number>;
    recentActivity: any[];
  }>;

  // Planning
  getNeedAssessments(): Promise<NeedAssessment[]>;
  createNeedAssessment(item: InsertNeedAssessment): Promise<NeedAssessment>;
  getAssetRequests(): Promise<AssetRequest[]>;
  createAssetRequest(item: InsertAssetRequest): Promise<AssetRequest>;
}

export class DatabaseStorage implements IStorage {
  // Reference Data Implementations
  async getAssetTypes(): Promise<AssetType[]> {
    return await db.select().from(assetTypes);
  }
  async createAssetType(item: InsertAssetType): Promise<AssetType> {
    const [result] = await db.insert(assetTypes).values(item).returning();
    return result;
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }
  async createCategory(item: InsertCategory): Promise<Category> {
    const [result] = await db.insert(categories).values(item).returning();
    return result;
  }

  async getSubCategories(): Promise<SubCategory[]> {
    return await db.select().from(subCategories);
  }
  async createSubCategory(item: InsertSubCategory): Promise<SubCategory> {
    const [result] = await db.insert(subCategories).values(item).returning();
    return result;
  }

  async getDepartments(): Promise<Department[]> {
    return await db.select().from(departments);
  }
  async createDepartment(item: InsertDepartment): Promise<Department> {
    const [result] = await db.insert(departments).values(item).returning();
    return result;
  }

  async getLocations(): Promise<Location[]> {
    return await db.select().from(locations);
  }
  async createLocation(item: InsertLocation): Promise<Location> {
    const [result] = await db.insert(locations).values(item).returning();
    return result;
  }

  async getMakes(): Promise<Make[]> {
    return await db.select().from(makes);
  }
  async createMake(item: InsertMake): Promise<Make> {
    const [result] = await db.insert(makes).values(item).returning();
    return result;
  }

  async getModels(): Promise<Model[]> {
    return await db.select().from(models);
  }
  async createModel(item: InsertModel): Promise<Model> {
    const [result] = await db.insert(models).values(item).returning();
    return result;
  }

  async getSuppliers(): Promise<Supplier[]> {
    return await db.select().from(suppliers);
  }
  async createSupplier(item: InsertSupplier): Promise<Supplier> {
    const [result] = await db.insert(suppliers).values(item).returning();
    return result;
  }

  async getStatuses(): Promise<Status[]> {
    return await db.select().from(statuses);
  }
  async createStatus(item: InsertStatus): Promise<Status> {
    const [result] = await db.insert(statuses).values(item).returning();
    return result;
  }

  // Asset Implementations
  async getAssets(params?: { search?: string, statusId?: number, typeId?: number }): Promise<Asset[]> {
    let query = db.select().from(assets);
    const conditions = [];

    if (params?.search) {
      conditions.push(
        sql`${assets.name} ILIKE ${`%${params.search}%`} OR ${assets.tagNumber} ILIKE ${`%${params.search}%`}`
      );
    }
    if (params?.statusId) {
      conditions.push(eq(assets.statusId, params.statusId));
    }
    if (params?.typeId) {
      conditions.push(eq(assets.assetTypeId, params.typeId));
    }

    if (conditions.length > 0) {
      // @ts-ignore - simple and logic
      return await query.where(sql.join(conditions, sql` AND `));
    }

    return await query;
  }

  async getAsset(id: number): Promise<Asset | undefined> {
    const [result] = await db.select().from(assets).where(eq(assets.id, id));
    return result;
  }

  async createAsset(item: InsertAsset): Promise<Asset> {
    const [result] = await db.insert(assets).values(item).returning();
    return result;
  }

  async updateAsset(id: number, item: Partial<InsertAsset>): Promise<Asset> {
    const [result] = await db.update(assets).set(item).where(eq(assets.id, id)).returning();
    return result;
  }

  async deleteAsset(id: number): Promise<void> {
    await db.delete(assets).where(eq(assets.id, id));
  }

  // Lifecycle
  async addAssetHistory(item: InsertAssetHistory): Promise<AssetHistory> {
    const [result] = await db.insert(assetHistory).values(item).returning();
    return result;
  }

  async getAssetHistory(assetId: number): Promise<AssetHistory[]> {
    return await db.select().from(assetHistory).where(eq(assetHistory.assetId, assetId)).orderBy(desc(assetHistory.date));
  }

  // Dashboard
  async getDashboardStats() {
    // This is a simplified implementation. Real implementation would use aggregation queries.
    const allAssets = await db.select().from(assets);
    const allStatuses = await db.select().from(statuses);
    const allTypes = await db.select().from(assetTypes);
    const history = await db.select({
        id: assetHistory.id,
        action: assetHistory.action,
        date: assetHistory.date,
        assetName: assets.name
      })
      .from(assetHistory)
      .leftJoin(assets, eq(assetHistory.assetId, assets.id))
      .orderBy(desc(assetHistory.date))
      .limit(5);

    const totalAssets = allAssets.length;
    const totalValue = allAssets.reduce((sum, a) => sum + Number(a.purchaseCost || 0), 0);

    const byStatus: Record<string, number> = {};
    allAssets.forEach(a => {
      const statusName = allStatuses.find(s => s.id === a.statusId)?.name || 'Unknown';
      byStatus[statusName] = (byStatus[statusName] || 0) + 1;
    });

    const byType: Record<string, number> = {};
    allAssets.forEach(a => {
      const typeName = allTypes.find(t => t.id === a.assetTypeId)?.name || 'Unknown';
      byType[typeName] = (byType[typeName] || 0) + 1;
    });

    return {
      totalAssets,
      totalValue,
      byStatus,
      byType,
      recentActivity: history.map(h => ({
        id: h.id,
        assetName: h.assetName || 'Unknown Asset',
        action: h.action,
        date: h.date ? new Date(h.date).toISOString() : new Date().toISOString(),
      }))
    };
  }

  // Planning Implementation
  async getNeedAssessments(): Promise<NeedAssessment[]> {
    return await db.select().from(needAssessments);
  }
  async createNeedAssessment(item: InsertNeedAssessment): Promise<NeedAssessment> {
    const [result] = await db.insert(needAssessments).values(item).returning();
    return result;
  }
  async getAssetRequests(): Promise<AssetRequest[]> {
    return await db.select().from(assetRequests);
  }
  async createAssetRequest(item: InsertAssetRequest): Promise<AssetRequest> {
    const [result] = await db.insert(assetRequests).values(item).returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
