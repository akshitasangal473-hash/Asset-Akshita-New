import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Database,
  PlusCircle,
  Settings,
  Archive,
  Trash2,
  AlertTriangle,
  TrendingDown,
  Upload,
  Layers,
  MapPin,
  Building2,
  Tag,
  Box,
  Truck,
  ChevronDown,
  ChevronRight,
  Monitor
} from "lucide-react";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";

interface SidebarItemProps {
  href: string;
  icon: React.ElementType;
  label: string;
}

function SidebarItem({ href, icon: Icon, label }: SidebarItemProps) {
  const [location] = useLocation();
  const isActive = location === href;

  return (
    <Link href={href}>
      <div className={cn("sidebar-link cursor-pointer mb-1", isActive && "active")}>
        <Icon size={18} />
        <span>{label}</span>
      </div>
    </Link>
  );
}

export function Sidebar() {
  const [isMasterOpen, setIsMasterOpen] = useState(true);
  const [isAssetsOpen, setIsAssetsOpen] = useState(true);

  return (
    <aside className="w-64 bg-[hsl(var(--sidebar-bg))] text-[hsl(var(--sidebar-fg))] h-screen flex flex-col fixed left-0 top-0 z-50 border-r border-white/10 shadow-2xl">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Monitor className="text-white h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">AssetFlow</h1>
            <p className="text-xs text-blue-200/60">Lifecycle Management</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        {/* Dashboard */}
        <div>
          <h3 className="text-xs font-semibold text-blue-200/40 uppercase tracking-wider mb-2 px-3">Overview</h3>
          <SidebarItem href="/" icon={LayoutDashboard} label="Dashboard" />
        </div>

        {/* Asset Master Group */}
        <Collapsible open={isMasterOpen} onOpenChange={setIsMasterOpen} className="space-y-1">
          <div className="flex items-center justify-between px-3 mb-2">
             <h3 className="text-xs font-semibold text-blue-200/40 uppercase tracking-wider">Asset Master</h3>
             <CollapsibleTrigger asChild>
               <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-white/10 text-blue-200/40">
                 {isMasterOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
               </Button>
             </CollapsibleTrigger>
          </div>
          
          <CollapsibleContent className="space-y-1 pl-2">
            <SidebarItem href="/master" icon={LayoutDashboard} label="Master Dashboard" />
            <SidebarItem href="/master/asset-type" icon={Tag} label="Asset Type" />
            <SidebarItem href="/master/category" icon={Layers} label="Category" />
            <SidebarItem href="/master/sub-category" icon={Box} label="Sub Category" />
            <SidebarItem href="/master/department" icon={Building2} label="Department" />
            <SidebarItem href="/master/location" icon={MapPin} label="Location" />
            <SidebarItem href="/master/make" icon={Settings} label="Make" />
            <SidebarItem href="/master/model" icon={Box} label="Model" />
            <SidebarItem href="/master/supplier" icon={Truck} label="Supplier" />
            <SidebarItem href="/master/status" icon={Tag} label="Status" />
          </CollapsibleContent>
        </Collapsible>

        {/* Assets Operations Group */}
        <Collapsible open={isAssetsOpen} onOpenChange={setIsAssetsOpen} className="space-y-1">
          <div className="flex items-center justify-between px-3 mb-2">
             <h3 className="text-xs font-semibold text-blue-200/40 uppercase tracking-wider">Operations</h3>
             <CollapsibleTrigger asChild>
               <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-white/10 text-blue-200/40">
                 {isAssetsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
               </Button>
             </CollapsibleTrigger>
          </div>
          
          <CollapsibleContent className="space-y-1 pl-2">
            <SidebarItem href="/assets/create" icon={PlusCircle} label="Add IT Asset" />
            <SidebarItem href="/assets/list" icon={Database} label="Asset List" />
            <SidebarItem href="/assets/status-change" icon={Settings} label="Status Change" />
            <SidebarItem href="/assets/bulk-upload" icon={Upload} label="Bulk Upload" />
            <SidebarItem href="/assets/lost-stolen" icon={AlertTriangle} label="Lost/Stolen" />
            <SidebarItem href="/assets/retire" icon={Archive} label="Retire Assets" />
            <SidebarItem href="/assets/scrap" icon={Trash2} label="Scrap Assets" />
            <SidebarItem href="/assets/depreciation" icon={TrendingDown} label="Depreciation" />
          </CollapsibleContent>
        </Collapsible>
      </div>

      <div className="p-4 border-t border-white/10 bg-black/20">
        <div className="flex items-center gap-3 px-2">
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
            JD
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-white truncate">John Doe</p>
            <p className="text-xs text-blue-200/60 truncate">Admin</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
