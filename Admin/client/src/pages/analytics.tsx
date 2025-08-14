import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StatsCard from "@/components/ui/stats-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  Users, 
  Eye, 
  Clock, 
  MousePointer,
  Globe,
  Smartphone,
  Monitor
} from "lucide-react";
import { useState } from "react";

export default function Analytics() {
  const [dateRange, setDateRange] = useState("7d");
  
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ["/api/analytics", { dateRange }],
  });

  const { data: dashboardStats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: articlesData } = useQuery({
    queryKey: ["/api/articles", { limit: 10, status: "published" }],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Analytics</h1>
          <p className="text-slate-600">Analisis performa website dan artikel</p>
        </div>
        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-48" data-testid="select-date-range">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">7 Hari Terakhir</SelectItem>
            <SelectItem value="30d">30 Hari Terakhir</SelectItem>
            <SelectItem value="90d">3 Bulan Terakhir</SelectItem>
            <SelectItem value="1y">1 Tahun Terakhir</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Pengunjung"
          value={dashboardStats?.todayVisitors || 0}
          change="+12% vs periode sebelumnya"
          changeType="positive"
          icon={Users}
          iconColor="bg-blue-100 text-blue-600"
        />
        
        <StatsCard
          title="Page Views"
          value="24,549"
          change="+8% vs periode sebelumnya"
          changeType="positive"
          icon={Eye}
          iconColor="bg-emerald-100 text-emerald-600"
        />
        
        <StatsCard
          title="Bounce Rate"
          value="42.5%"
          change="-3% vs periode sebelumnya"
          changeType="positive"
          icon={MousePointer}
          iconColor="bg-amber-100 text-amber-600"
        />
        
        <StatsCard
          title="Avg. Session Duration"
          value="3m 24s"
          change="+15% vs periode sebelumnya"
          changeType="positive"
          icon={Clock}
          iconColor="bg-purple-100 text-purple-600"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Traffic Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-lg">
              <div className="text-center text-slate-500">
                <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Chart akan ditampilkan di sini</p>
                <p className="text-sm">Integrasi dengan analytics library</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Traffic Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-slate-700">Direct</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-slate-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: "45%" }}></div>
                  </div>
                  <span className="text-sm font-medium w-12">45%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm text-slate-700">Search</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-slate-200 rounded-full h-2">
                    <div className="bg-emerald-600 h-2 rounded-full" style={{ width: "32%" }}></div>
                  </div>
                  <span className="text-sm font-medium w-12">32%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-purple-600" />
                  <span className="text-sm text-slate-700">Social</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-slate-200 rounded-full h-2">
                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: "18%" }}></div>
                  </div>
                  <span className="text-sm font-medium w-12">18%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-amber-600" />
                  <span className="text-sm text-slate-700">Referral</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-slate-200 rounded-full h-2">
                    <div className="bg-amber-600 h-2 rounded-full" style={{ width: "5%" }}></div>
                  </div>
                  <span className="text-sm font-medium w-12">5%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Device Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Devices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-slate-700">Desktop</span>
                </div>
                <span className="text-sm font-medium">52%</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm text-slate-700">Mobile</span>
                </div>
                <span className="text-sm font-medium">43%</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-purple-600" />
                  <span className="text-sm text-slate-700">Tablet</span>
                </div>
                <span className="text-sm font-medium">5%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Popular Articles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {articlesData?.articles?.slice(0, 5).map((article: any, index: number) => (
                <div key={article.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3 flex-1">
                    <span className="text-sm font-medium text-slate-500 w-6">
                      {index + 1}.
                    </span>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-slate-800 truncate">
                        {article.title}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {new Date(article.publishedAt || article.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">
                      {article.viewCount || 0} views
                    </Badge>
                  </div>
                </div>
              )) || (
                <p className="text-center text-slate-500 py-4">
                  Tidak ada data artikel
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Real-time Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Page</TableHead>
                  <TableHead>Visitor</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Device</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Sample real-time data - in a real app this would be live data */}
                <TableRow>
                  <TableCell className="text-sm text-slate-500">
                    {new Date().toLocaleTimeString()}
                  </TableCell>
                  <TableCell className="text-sm">
                    /artikel/perkembangan-ekonomi-langsa
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">
                    Anonymous
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">Direct</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Monitor className="h-3 w-3" />
                      <span className="text-xs">Desktop</span>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                    Real-time data akan ditampilkan di sini
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
