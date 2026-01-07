import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";

// --- Generic Hook Generator Helper ---
function createMasterDataHooks<
  TResponse extends z.ZodTypeAny,
  TInput extends z.ZodTypeAny
>(
  listEndpoint: { path: string; responses: { 200: TResponse } },
  createEndpoint: { path: string; method: string; input: TInput; responses: { 201: any } },
  entityName: string
) {
  // Hook for fetching list
  const useList = () => {
    return useQuery({
      queryKey: [listEndpoint.path],
      queryFn: async () => {
        const res = await fetch(listEndpoint.path);
        if (!res.ok) throw new Error(`Failed to fetch ${entityName}`);
        return listEndpoint.responses[200].parse(await res.json());
      },
    });
  };

  // Hook for creating item
  const useCreate = () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: async (data: z.infer<TInput>) => {
        const res = await fetch(createEndpoint.path, {
          method: createEndpoint.method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) {
          const error = await res.json();
          throw new Error(error.message || `Failed to create ${entityName}`);
        }
        return createEndpoint.responses[201].parse(await res.json());
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [listEndpoint.path] });
      },
    });
  };

  return { useList, useCreate };
}

// --- Generate Hooks for all Master Data entities ---

export const useAssetTypes = createMasterDataHooks(api.assetTypes.list, api.assetTypes.create, "Asset Types");
export const useCategories = createMasterDataHooks(api.categories.list, api.categories.create, "Categories");
export const useSubCategories = createMasterDataHooks(api.subCategories.list, api.subCategories.create, "Sub Categories");
export const useDepartments = createMasterDataHooks(api.departments.list, api.departments.create, "Departments");
export const useLocations = createMasterDataHooks(api.locations.list, api.locations.create, "Locations");
export const useMakes = createMasterDataHooks(api.makes.list, api.makes.create, "Makes");
export const useModels = createMasterDataHooks(api.models.list, api.models.create, "Models");
export const useSuppliers = createMasterDataHooks(api.suppliers.list, api.suppliers.create, "Suppliers");
export const useStatuses = createMasterDataHooks(api.statuses.list, api.statuses.create, "Statuses");

