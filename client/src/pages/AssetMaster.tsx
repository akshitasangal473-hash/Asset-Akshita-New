import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  Settings2, 
  Layers, 
  Tags, 
  Building2, 
  MapPin, 
  Factory, 
  Monitor, 
  ShieldCheck, 
  Users 
} from "lucide-react";
import { useLocation } from "wouter";
import { 
  useAssetTypes, 
  useCategories, 
  useSubCategories, 
  useDepartments, 
  useLocations, 
  useMakes, 
  useModels, 
  useSuppliers, 
  useStatuses 
} from "@/hooks/use-master-data";

export default function AssetMaster() {
  const [, navigate] = useLocation();

  const masterSections = [
    {
      title: "Asset Types",
      description: "Manage asset type classifications",
      icon: Layers,
      href: "/master/asset-type",
      hook: useAssetTypes,
      buttonText: "Add Type"
    },
    {
      title: "Categories",
      description: "Manage asset categories",
      icon: Tags,
      href: "/master/category",
      hook: useCategories,
      buttonText: "Add Category"
    },
    {
      title: "Departments",
      description: "Manage organization departments",
      icon: Building2,
      href: "/master/department",
      hook: useDepartments,
      buttonText: "Add Department"
    },
    {
      title: "Locations",
      description: "Manage physical locations",
      icon: MapPin,
      href: "/master/location",
      hook: useLocations,
      buttonText: "Add Location"
    },
    {
      title: "Makes",
      description: "Manage asset manufacturers",
      icon: Factory,
      href: "/master/make",
      hook: useMakes,
      buttonText: "Add Make"
    },
    {
      title: "Models",
      description: "Manage asset models",
      icon: Monitor,
      href: "/master/model",
      hook: useModels,
      buttonText: "Add Model"
    },
    {
      title: "Statuses",
      description: "Manage lifecycle statuses",
      icon: ShieldCheck,
      href: "/master/status",
      hook: useStatuses,
      buttonText: "Add Status"
    },
    {
      title: "Suppliers",
      description: "Manage vendor information",
      icon: Users,
      href: "/master/supplier",
      hook: useSuppliers,
      buttonText: "Add Supplier"
    }
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Settings2 className="h-6 w-6 text-blue-600" />
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Asset Master</h1>
          </div>
          <p className="text-slate-500">Configure core asset data and lookup tables</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {masterSections.map((section) => (
            <MasterCard key={section.title} section={section} navigate={navigate} />
          ))}
        </div>
      </div>
    </Layout>
  );
}

function MasterCard({ section, navigate }: { section: any, navigate: any }) {
  const { useList } = section.hook;
  const { data: items } = useList();
  const count = items?.length ?? 0;

  return (
    <Card className="shadow-sm border-slate-200 hover:shadow-md transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-semibold text-slate-900">{section.title}</h3>
            <p className="text-xs text-slate-500 mt-1">{count} entries</p>
          </div>
          <div className="p-2 rounded-lg bg-slate-50">
            <section.icon className="h-5 w-5 text-slate-400" />
          </div>
        </div>
        
        <Button 
          variant="outline" 
          className="w-full justify-center border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 h-9"
          onClick={() => navigate(section.href)}
        >
          <Plus className="mr-2 h-4 w-4" />
          {section.buttonText}
        </Button>
      </CardContent>
    </Card>
  );
}
