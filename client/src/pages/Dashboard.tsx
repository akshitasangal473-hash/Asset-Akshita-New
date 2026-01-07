import { Layout } from "@/components/Layout";
import { useDashboardStats } from "@/hooks/use-assets";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { Box, DollarSign, Activity, AlertTriangle, MonitorCheck, TrendingUp, TrendingDown } from "lucide-react";

// Professional color palette for charts
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) return <DashboardSkeleton />;

  if (!stats) return <div>Error loading dashboard</div>;

  // Transform data for Recharts
  const statusData = Object.entries(stats.byStatus).map(([name, value]) => ({ name, value }));
  const typeData = Object.entries(stats.byType).map(([name, value]) => ({ name, value }));

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 mt-1">Real-time insights into your asset inventory and value.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Total Assets" 
            value={stats.totalAssets.toLocaleString()} 
            icon={Box} 
            trend="+12% from last month"
            trendUp={true}
            color="bg-blue-500"
          />
          <StatCard 
            title="Total Value" 
            value={`$${stats.totalValue.toLocaleString()}`} 
            icon={DollarSign} 
            trend="+5% value increase"
            trendUp={true}
            color="bg-emerald-500"
          />
          <StatCard 
            title="Active Assets" 
            value={stats.byStatus['In Use']?.toString() || "0"} 
            icon={MonitorCheck} 
            trend="92% utilization rate"
            trendUp={true}
            color="bg-indigo-500"
          />
          <StatCard 
            title="Alerts" 
            value="3" 
            icon={AlertTriangle} 
            trend="Warranty expiring soon"
            trendUp={false}
            color="bg-amber-500"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-md border-slate-200 hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-800">Assets by Status</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-md border-slate-200 hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-800">Assets by Type</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeData}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="shadow-md border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Activity className="h-5 w-5 text-slate-400" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentActivity.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No recent activity found.</p>
              ) : (
                stats.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center">
                        <Box className="h-5 w-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{activity.assetName}</p>
                        <p className="text-sm text-slate-500">{activity.action}</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 font-medium bg-slate-50 px-3 py-1 rounded-full">
                      {new Date(activity.date).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

function StatCard({ title, value, icon: Icon, trend, trendUp, color }: any) {
  return (
    <Card className="shadow-md border-slate-200 hover:translate-y-[-2px] transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <h3 className="text-3xl font-bold text-slate-900 mt-2">{value}</h3>
          </div>
          <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
            <Icon className={`h-6 w-6 ${color.replace('bg-', 'text-')}`} />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2">
          {trendUp ? (
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          ) : (
            <TrendingDown className="h-4 w-4 text-rose-500" />
          )}
          <span className={`text-sm font-medium ${trendUp ? 'text-emerald-500' : 'text-rose-500'}`}>
            {trend}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <Layout>
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-1/3 bg-slate-200 rounded-md mb-2"></div>
        <div className="h-4 w-1/4 bg-slate-200 rounded-md"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-6 mt-6">
          <div className="h-[300px] bg-slate-200 rounded-xl"></div>
          <div className="h-[300px] bg-slate-200 rounded-xl"></div>
        </div>
      </div>
    </Layout>
  );
}
