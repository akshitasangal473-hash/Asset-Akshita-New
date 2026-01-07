import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import AssetList from "@/pages/AssetList";
import CreateAsset from "@/pages/CreateAsset";
import AssetMaster from "@/pages/AssetMaster";
import NeedAssessment from "@/pages/NeedAssessment";
import AssetRequest from "@/pages/AssetRequest";
import GenericMasterData from "@/pages/GenericMasterData";
import { 
  useAssetTypes, 
  useCategories, 
  useDepartments, 
  useLocations, 
  useMakes, 
  useModels, 
  useStatuses, 
  useSubCategories, 
  useSuppliers 
} from "@/hooks/use-master-data";
import { 
  insertAssetTypeSchema,
  insertCategorySchema,
  insertDepartmentSchema,
  insertLocationSchema,
  insertMakeSchema,
  insertModelSchema,
  insertStatusSchema,
  insertSubCategorySchema,
  insertSupplierSchema
} from "@shared/schema";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/assets/list" component={AssetList} />
      <Route path="/assets/create" component={CreateAsset} />
      <Route path="/master" component={AssetMaster} />
      <Route path="/planning/assessment" component={NeedAssessment} />
      <Route path="/planning/request" component={AssetRequest} />
      
      {/* Master Data Routes using Generic Page */}
      <Route path="/master/asset-type">
        {() => (
          <GenericMasterData 
            title="Asset Types" 
            description="Manage asset type classifications."
            useHooks={useAssetTypes}
            schema={insertAssetTypeSchema}
            fields={[{ name: "name", label: "Type Name", placeholder: "e.g. Laptop" }]}
          />
        )}
      </Route>
      <Route path="/master/category">
        {() => (
          <GenericMasterData 
            title="Categories" 
            description="Manage asset categories."
            useHooks={useCategories}
            schema={insertCategorySchema}
            fields={[{ name: "name", label: "Category Name", placeholder: "e.g. Hardware" }]}
          />
        )}
      </Route>
      <Route path="/master/sub-category">
        {() => (
          <GenericMasterData 
            title="Sub Categories" 
            description="Manage asset sub-categories."
            useHooks={useSubCategories}
            schema={insertSubCategorySchema}
            fields={[{ name: "name", label: "Sub Category Name", placeholder: "e.g. Monitors" }]}
          />
        )}
      </Route>
      <Route path="/master/department">
        {() => (
          <GenericMasterData 
            title="Departments" 
            description="Manage organization departments."
            useHooks={useDepartments}
            schema={insertDepartmentSchema}
            fields={[
              { name: "name", label: "Department Name", placeholder: "e.g. IT" },
              { name: "code", label: "Code", placeholder: "e.g. IT-01" }
            ]}
          />
        )}
      </Route>
      <Route path="/master/location">
        {() => (
          <GenericMasterData 
            title="Locations" 
            description="Manage physical locations."
            useHooks={useLocations}
            schema={insertLocationSchema}
            fields={[
              { name: "name", label: "Location Name", placeholder: "e.g. HQ" },
              { name: "address", label: "Address", placeholder: "123 Main St" }
            ]}
          />
        )}
      </Route>
      <Route path="/master/make">
        {() => (
          <GenericMasterData 
            title="Makes" 
            description="Manage asset manufacturers."
            useHooks={useMakes}
            schema={insertMakeSchema}
            fields={[{ name: "name", label: "Make Name", placeholder: "e.g. Dell" }]}
          />
        )}
      </Route>
      <Route path="/master/model">
        {() => (
          <GenericMasterData 
            title="Models" 
            description="Manage asset models."
            useHooks={useModels}
            schema={insertModelSchema}
            fields={[{ name: "name", label: "Model Name", placeholder: "e.g. XPS 15" }]}
          />
        )}
      </Route>
      <Route path="/master/supplier">
        {() => (
          <GenericMasterData 
            title="Suppliers" 
            description="Manage vendor information."
            useHooks={useSuppliers}
            schema={insertSupplierSchema}
            fields={[
              { name: "name", label: "Supplier Name", placeholder: "e.g. BestBuy" },
              { name: "contactPerson", label: "Contact Person", placeholder: "John Doe" },
              { name: "email", label: "Email", placeholder: "contact@supplier.com", type: "email" }
            ]}
          />
        )}
      </Route>
      <Route path="/master/status">
        {() => (
          <GenericMasterData 
            title="Statuses" 
            description="Manage asset lifecycle statuses."
            useHooks={useStatuses}
            schema={insertStatusSchema}
            fields={[
              { name: "name", label: "Status Name", placeholder: "e.g. In Use" },
              { name: "color", label: "Color Hex", placeholder: "#000000" }
            ]}
          />
        )}
      </Route>

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
