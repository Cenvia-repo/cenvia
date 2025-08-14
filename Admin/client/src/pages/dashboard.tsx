import { useQuery } from "@tanstack/react-query";
import StatsCard from "@/components/ui/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Users, 
  MessageSquare, 
  Calendar,
  TrendingUp,
  Clock
} from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: recentArticles } = useQuery({
    queryKey: ["/api/articles", { limit: 5, status: "published" }],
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
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-600">
          Selamat datang kembali! Berikut adalah ringkasan aktivitas hari ini.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Artikel"
          value={(stats as any)?.totalArticles || 0}
          change="+12 bulan ini"
          changeType="positive"
          icon={FileText}
          iconColor="bg-primary-100 text-primary-600"
        />
        
        <StatsCard
          title="Pengunjung Hari Ini"
          value={(stats as any)?.todayVisitors || 0}
          change="+18% vs kemarin"
          changeType="positive"
          icon={Users}
          iconColor="bg-emerald-100 text-emerald-600"
        />
        
        <StatsCard
          title="Komentar Pending"
          value={(stats as any)?.pendingComments || 0}
          change="Perlu moderasi"
          changeType="neutral"
          icon={MessageSquare}
          iconColor="bg-amber-100 text-amber-600"
        />
        
        <StatsCard
          title="Artikel Terjadwal"
          value={(stats as any)?.scheduledArticles || 0}
          change="Minggu ini"
          changeType="neutral"
          icon={Calendar}
          iconColor="bg-primary-100 text-primary-600"
        />
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Statistik Pengunjung (7 hari terakhir)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-slate-500">
              <p>Chart akan ditampilkan di sini</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Kategori Populer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Politik</span>
                <span className="text-sm font-medium">45 artikel</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div className="bg-primary-600 h-2 rounded-full" style={{ width: "75%" }}></div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Ekonomi</span>
                <span className="text-sm font-medium">32 artikel</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: "53%" }}></div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Olahraga</span>
                <span className="text-sm font-medium">28 artikel</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div className="bg-amber-500 h-2 rounded-full" style={{ width: "47%" }}></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Articles and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Artikel Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(recentArticles as any)?.articles?.slice(0, 3).map((article: any) => (
                <div key={article.id} className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-slate-200 rounded-lg flex-shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-slate-800 truncate">
                      {article.title}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {new Date(article.createdAt).toLocaleDateString()} • {article.category?.name}
                    </p>
                  </div>
                  <Badge variant={article.status === "published" ? "default" : "secondary"}>
                    {article.status}
                  </Badge>
                </div>
              )) || (
                <p className="text-sm text-slate-500 text-center py-4">
                  Tidak ada artikel terbaru
                </p>
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Aktivitas Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <FileText className="h-4 w-4 text-primary-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-800">
                    <span className="font-medium">Sari Dewi</span> menambahkan artikel baru
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    5 menit yang lalu
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-800">
                    <span className="font-medium">Ahmad Rizky</span> menerbitkan artikel "Perkembangan Ekonomi"
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    30 menit yang lalu
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="h-4 w-4 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-800">
                    3 komentar baru menunggu moderasi
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    1 jam yang lalu
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
