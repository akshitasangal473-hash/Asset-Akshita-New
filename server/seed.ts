import { storage } from "./storage";

export async function seed() {
  // Check if data exists
  const existingTypes = await storage.getAssetTypes();
  if (existingTypes.length > 0) return;

  console.log("Seeding reference data...");

  // Asset Types
  await storage.createAssetType({ name: "Laptop", description: "Portable computers" });
  await storage.createAssetType({ name: "Desktop", description: "Workstations" });
  await storage.createAssetType({ name: "Monitor", description: "Displays" });
  await storage.createAssetType({ name: "Mobile", description: "Phones and Tablets" });

  // Categories
  const hw = await storage.createCategory({ name: "Hardware", assetTypeId: 1 });
  await storage.createCategory({ name: "Software", assetTypeId: 1 });

  // Sub Categories
  await storage.createSubCategory({ name: "Notebook", categoryId: hw.id });

  // Departments
  await storage.createDepartment({ name: "IT", code: "IT-001" });
  await storage.createDepartment({ name: "HR", code: "HR-001" });
  await storage.createDepartment({ name: "Finance", code: "FIN-001" });

  // Locations
  await storage.createLocation({ name: "New York HQ", address: "123 Wall St" });
  await storage.createLocation({ name: "London Office", address: "456 High St" });
  await storage.createLocation({ name: "Remote", address: "N/A" });

  // Makes
  const apple = await storage.createMake({ name: "Apple" });
  const dell = await storage.createMake({ name: "Dell" });
  const lenovo = await storage.createMake({ name: "Lenovo" });

  // Models
  await storage.createModel({ name: "MacBook Pro M3", makeId: apple.id });
  await storage.createModel({ name: "XPS 15", makeId: dell.id });
  await storage.createModel({ name: "ThinkPad X1", makeId: lenovo.id });

  // Suppliers
  await storage.createSupplier({ name: "CDW", contactPerson: "John Doe", email: "john@cdw.com" });
  await storage.createSupplier({ name: "Apple Business", contactPerson: "Jane Smith", email: "jane@apple.com" });

  // Statuses
  const inUse = await storage.createStatus({ name: "In Use", color: "#22c55e" }); // Green
  await storage.createStatus({ name: "In Stock", color: "#3b82f6" }); // Blue
  await storage.createStatus({ name: "Retired", color: "#6b7280" }); // Gray
  await storage.createStatus({ name: "Lost", color: "#ef4444" }); // Red
  await storage.createStatus({ name: "Stolen", color: "#b91c1c" }); // Dark Red
  await storage.createStatus({ name: "Scrapped", color: "#000000" }); // Black

  // Sample Asset
  await storage.createAsset({
    tagNumber: "ASSET-001",
    name: "John's MacBook",
    description: "Primary dev machine",
    assetTypeId: 1,
    categoryId: hw.id,
    makeId: apple.id,
    modelId: 1,
    statusId: inUse.id,
    purchaseCost: "2500.00",
    purchaseDate: new Date().toISOString().split('T')[0],
  });

  console.log("Seeding complete.");
}
