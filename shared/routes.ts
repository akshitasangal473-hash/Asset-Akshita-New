import { z } from 'zod';
import { 
  insertAssetSchema, 
  insertAssetTypeSchema,
  insertCategorySchema,
  insertDepartmentSchema,
  insertLocationSchema,
  insertMakeSchema,
  insertModelSchema,
  insertStatusSchema,
  insertSubCategorySchema,
  insertSupplierSchema,
  insertNeedAssessmentSchema,
  insertAssetRequestSchema,
  assets,
  assetTypes,
  categories,
  departments,
  locations,
  makes,
  models,
  statuses,
  subCategories,
  suppliers,
  needAssessments,
  assetRequests
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// Generic list response schema helper
const listResponse = <T extends z.ZodTypeAny>(schema: T) => z.array(schema);

export const api = {
  // --- Reference Data Endpoints ---
  assetTypes: {
    list: { method: 'GET' as const, path: '/api/asset-types', responses: { 200: listResponse(z.custom<typeof assetTypes.$inferSelect>()) } },
    create: { method: 'POST' as const, path: '/api/asset-types', input: insertAssetTypeSchema, responses: { 201: z.custom<typeof assetTypes.$inferSelect>() } },
  },
  categories: {
    list: { method: 'GET' as const, path: '/api/categories', responses: { 200: listResponse(z.custom<typeof categories.$inferSelect>()) } },
    create: { method: 'POST' as const, path: '/api/categories', input: insertCategorySchema, responses: { 201: z.custom<typeof categories.$inferSelect>() } },
  },
  subCategories: {
    list: { method: 'GET' as const, path: '/api/sub-categories', responses: { 200: listResponse(z.custom<typeof subCategories.$inferSelect>()) } },
    create: { method: 'POST' as const, path: '/api/sub-categories', input: insertSubCategorySchema, responses: { 201: z.custom<typeof subCategories.$inferSelect>() } },
  },
  departments: {
    list: { method: 'GET' as const, path: '/api/departments', responses: { 200: listResponse(z.custom<typeof departments.$inferSelect>()) } },
    create: { method: 'POST' as const, path: '/api/departments', input: insertDepartmentSchema, responses: { 201: z.custom<typeof departments.$inferSelect>() } },
  },
  locations: {
    list: { method: 'GET' as const, path: '/api/locations', responses: { 200: listResponse(z.custom<typeof locations.$inferSelect>()) } },
    create: { method: 'POST' as const, path: '/api/locations', input: insertLocationSchema, responses: { 201: z.custom<typeof locations.$inferSelect>() } },
  },
  makes: {
    list: { method: 'GET' as const, path: '/api/makes', responses: { 200: listResponse(z.custom<typeof makes.$inferSelect>()) } },
    create: { method: 'POST' as const, path: '/api/makes', input: insertMakeSchema, responses: { 201: z.custom<typeof makes.$inferSelect>() } },
  },
  models: {
    list: { method: 'GET' as const, path: '/api/models', responses: { 200: listResponse(z.custom<typeof models.$inferSelect>()) } },
    create: { method: 'POST' as const, path: '/api/models', input: insertModelSchema, responses: { 201: z.custom<typeof models.$inferSelect>() } },
  },
  suppliers: {
    list: { method: 'GET' as const, path: '/api/suppliers', responses: { 200: listResponse(z.custom<typeof suppliers.$inferSelect>()) } },
    create: { method: 'POST' as const, path: '/api/suppliers', input: insertSupplierSchema, responses: { 201: z.custom<typeof suppliers.$inferSelect>() } },
  },
  statuses: {
    list: { method: 'GET' as const, path: '/api/statuses', responses: { 200: listResponse(z.custom<typeof statuses.$inferSelect>()) } },
    create: { method: 'POST' as const, path: '/api/statuses', input: insertStatusSchema, responses: { 201: z.custom<typeof statuses.$inferSelect>() } },
  },

  // --- Main Asset Endpoints ---
  assets: {
    list: {
      method: 'GET' as const,
      path: '/api/assets',
      input: z.object({
        search: z.string().optional(),
        statusId: z.coerce.number().optional(),
        typeId: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: listResponse(z.custom<typeof assets.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/assets/:id',
      responses: {
        200: z.custom<typeof assets.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/assets',
      input: insertAssetSchema,
      responses: {
        201: z.custom<typeof assets.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/assets/:id',
      input: insertAssetSchema.partial(),
      responses: {
        200: z.custom<typeof assets.$inferSelect>(),
        404: errorSchemas.notFound,
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/assets/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    // Lifecycle Actions
    retire: {
      method: 'POST' as const,
      path: '/api/assets/:id/retire',
      input: z.object({ reason: z.string() }),
      responses: { 200: z.custom<typeof assets.$inferSelect>() },
    },
    scrap: {
      method: 'POST' as const,
      path: '/api/assets/:id/scrap',
      input: z.object({ reason: z.string() }),
      responses: { 200: z.custom<typeof assets.$inferSelect>() },
    },
    lostStolen: {
      method: 'POST' as const,
      path: '/api/assets/:id/lost-stolen',
      input: z.object({ details: z.string(), type: z.enum(['lost', 'stolen']) }),
      responses: { 200: z.custom<typeof assets.$inferSelect>() },
    },
  },

  // --- Planning & Request Endpoints ---
  planning: {
    assessments: {
      list: { method: 'GET' as const, path: '/api/planning/assessments', responses: { 200: listResponse(z.custom<typeof needAssessments.$inferSelect>()) } },
      create: { method: 'POST' as const, path: '/api/planning/assessments', input: insertNeedAssessmentSchema, responses: { 201: z.custom<typeof needAssessments.$inferSelect>() } },
    },
    requests: {
      list: { method: 'GET' as const, path: '/api/planning/requests', responses: { 200: listResponse(z.custom<typeof assetRequests.$inferSelect>()) } },
      create: { method: 'POST' as const, path: '/api/planning/requests', input: insertAssetRequestSchema, responses: { 201: z.custom<typeof assetRequests.$inferSelect>() } },
      bulk: { method: 'POST' as const, path: '/api/planning/requests/bulk', input: z.array(insertAssetRequestSchema), responses: { 201: listResponse(z.custom<typeof assetRequests.$inferSelect>()) } },
    },
  },
  
  // --- Dashboard Stats ---
  dashboard: {
    stats: {
      method: 'GET' as const,
      path: '/api/dashboard/stats',
      responses: {
        200: z.object({
          totalAssets: z.number(),
          totalValue: z.number(),
          byStatus: z.record(z.number()),
          byType: z.record(z.number()),
          recentActivity: z.array(z.object({
            id: z.number(),
            assetName: z.string(),
            action: z.string(),
            date: z.string(),
          })),
        }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
