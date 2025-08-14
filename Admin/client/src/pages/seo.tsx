import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Search, 
  Globe, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  XCircle,
  Settings,
  FileText,
  Link
} from "lucide-react";

const seoSettingsSchema = z.object({
  siteTitle: z.string().min(1, "Site title is required"),
  siteDescription: z.string().min(1, "Site description is required"),
  siteKeywords: z.string(),
  sitemap: z.string().url().optional().or(z.literal("")),
  robotsTxt: z.string(),
  googleAnalytics: z.string().optional(),
  googleSearchConsole: z.string().optional(),
  facebookPixel: z.string().optional(),
});

export default function SEO() {
  const [activeTab, setActiveTab] = useState("settings");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ["/api/settings"],
  });

  const { data: articles } = useQuery({
    queryKey: ["/api/articles", { limit: 10 }],
  });

  const form = useForm<z.infer<typeof seoSettingsSchema>>({
    resolver: zodResolver(seoSettingsSchema),
    defaultValues: {
      siteTitle: "",
      siteDescription: "",
      siteKeywords: "",
      sitemap: "",
      robotsTxt: "",
      googleAnalytics: "",
      googleSearchConsole: "",
      facebookPixel: "",
    },
  });

  // Update form values when settings are loaded
  React.useEffect(() => {
    if (settings && Array.isArray(settings)) {
      form.reset({
        siteTitle: settings.find((s: any) => s.key === "siteTitle")?.value || "",
        siteDescription: settings.find((s: any) => s.key === "siteDescription")?.value || "",
        siteKeywords: settings.find((s: any) => s.key === "siteKeywords")?.value || "",
        sitemap: settings.find((s: any) => s.key === "sitemap")?.value || "",
        robotsTxt: settings.find((s: any) => s.key === "robotsTxt")?.value || "",
        googleAnalytics: settings.find((s: any) => s.key === "googleAnalytics")?.value || "",
        googleSearchConsole: settings.find((s: any) => s.key === "googleSearchConsole")?.value || "",
        facebookPixel: settings.find((s: any) => s.key === "facebookPixel")?.value || "",
      });
    }
  }, [settings, form]);

  const updateSettingMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: any }) => {
      const response = await apiRequest("PUT", `/api/settings/${key}`, { value });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    },
  });

  const onSubmit = async (data: z.infer<typeof seoSettingsSchema>) => {
    try {
      // Update each setting individually
      await Promise.all([
        updateSettingMutation.mutateAsync({ key: "siteTitle", value: data.siteTitle }),
        updateSettingMutation.mutateAsync({ key: "siteDescription", value: data.siteDescription }),
        updateSettingMutation.mutateAsync({ key: "siteKeywords", value: data.siteKeywords }),
        updateSettingMutation.mutateAsync({ key: "sitemap", value: data.sitemap }),
        updateSettingMutation.mutateAsync({ key: "robotsTxt", value: data.robotsTxt }),
        updateSettingMutation.mutateAsync({ key: "googleAnalytics", value: data.googleAnalytics }),
        updateSettingMutation.mutateAsync({ key: "googleSearchConsole", value: data.googleSearchConsole }),
        updateSettingMutation.mutateAsync({ key: "facebookPixel", value: data.facebookPixel }),
      ]);
      
      toast({
        title: "Berhasil",
        description: "Pengaturan SEO berhasil diperbarui",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memperbarui pengaturan SEO",
      });
    }
  };

  const getSEOScore = (article: any) => {
    let score = 0;
    if (article.metaTitle) score += 25;
    if (article.metaDescription) score += 25;
    if (article.slug) score += 25;
    if (article.featuredImage) score += 25;
    return score;
  };

  const getSEOBadge = (score: number) => {
    if (score >= 75) return <Badge className="bg-emerald-100 text-emerald-800">Baik</Badge>;
    if (score >= 50) return <Badge className="bg-amber-100 text-amber-800">Sedang</Badge>;
    return <Badge className="bg-red-100 text-red-800">Buruk</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">SEO Manager</h1>
        <p className="text-slate-600">Kelola SEO dan optimasi search engine</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab("settings")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "settings"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
            data-testid="tab-seo-settings"
          >
            <Settings className="h-4 w-4 inline mr-2" />
            Pengaturan SEO
          </button>
          <button
            onClick={() => setActiveTab("articles")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "articles"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
            data-testid="tab-article-seo"
          >
            <FileText className="h-4 w-4 inline mr-2" />
            SEO Artikel
          </button>
          <button
            onClick={() => setActiveTab("analysis")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "analysis"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
            data-testid="tab-seo-analysis"
          >
            <TrendingUp className="h-4 w-4 inline mr-2" />
            Analisis SEO
          </button>
        </nav>
      </div>

      {/* SEO Settings Tab */}
      {activeTab === "settings" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Pengaturan Dasar</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="siteTitle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Site Title</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Langsa Post - Berita Terkini Langsa"
                              {...field}
                              data-testid="input-site-title"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="siteDescription"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Site Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Portal berita terpercaya untuk informasi terkini di Langsa dan sekitarnya"
                              rows={3}
                              {...field}
                              data-testid="textarea-site-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="siteKeywords"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Site Keywords</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="berita langsa, news, politik, ekonomi, olahraga"
                              {...field}
                              data-testid="input-site-keywords"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="robotsTxt"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Robots.txt</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="User-agent: *&#10;Disallow: /admin&#10;Sitemap: https://langsapost.com/sitemap.xml"
                              rows={5}
                              {...field}
                              data-testid="textarea-robots-txt"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      disabled={updateSettingMutation.isPending}
                      data-testid="button-save-seo-settings"
                    >
                      {updateSettingMutation.isPending ? "Menyimpan..." : "Simpan Pengaturan"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Integrasi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="googleAnalytics"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Google Analytics ID</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="GA-XXXXXXXXX-X"
                          {...field}
                          data-testid="input-google-analytics"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="googleSearchConsole"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Google Search Console</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Verification code"
                          {...field}
                          data-testid="input-search-console"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="facebookPixel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Facebook Pixel ID</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Facebook Pixel ID"
                          {...field}
                          data-testid="input-facebook-pixel"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>SEO Tools</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start" data-testid="button-generate-sitemap">
                  <Link className="h-4 w-4 mr-2" />
                  Generate Sitemap
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-test-robots">
                  <Search className="h-4 w-4 mr-2" />
                  Test Robots.txt
                </Button>
                <Button variant="outline" className="w-full justify-start" data-testid="button-submit-sitemap">
                  <Globe className="h-4 w-4 mr-2" />
                  Submit to Google
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Article SEO Tab */}
      {activeTab === "articles" && (
        <Card>
          <CardHeader>
            <CardTitle>SEO Artikel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(articles?.articles && Array.isArray(articles.articles)) ? articles.articles.map((article: any) => (
                <div key={article.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-slate-800 mb-1">
                      {article.title}
                    </h4>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        {article.metaTitle ? <CheckCircle className="h-3 w-3 text-emerald-600" /> : <XCircle className="h-3 w-3 text-red-600" />}
                        Meta Title
                      </span>
                      <span className="flex items-center gap-1">
                        {article.metaDescription ? <CheckCircle className="h-3 w-3 text-emerald-600" /> : <XCircle className="h-3 w-3 text-red-600" />}
                        Meta Description
                      </span>
                      <span className="flex items-center gap-1">
                        {article.featuredImage ? <CheckCircle className="h-3 w-3 text-emerald-600" /> : <XCircle className="h-3 w-3 text-red-600" />}
                        Featured Image
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getSEOBadge(getSEOScore(article))}
                    <span className="text-sm font-medium text-slate-600">
                      {getSEOScore(article)}%
                    </span>
                  </div>
                </div>
              )) : (
                <p className="text-center text-slate-500 py-8">
                  Tidak ada artikel ditemukan
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* SEO Analysis Tab */}
      {activeTab === "analysis" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>SEO Health Check</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                    <span className="text-sm font-medium">Site Title</span>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-800">OK</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                    <span className="text-sm font-medium">Meta Description</span>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-800">OK</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-amber-600" />
                    <span className="text-sm font-medium">Sitemap</span>
                  </div>
                  <Badge className="bg-amber-100 text-amber-800">Warning</Badge>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    <span className="text-sm font-medium">SSL Certificate</span>
                  </div>
                  <Badge className="bg-red-100 text-red-800">Error</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rekomendasi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <h4 className="text-sm font-medium text-blue-800 mb-2">
                    Tambahkan Alt Text untuk Gambar
                  </h4>
                  <p className="text-xs text-blue-600">
                    Beberapa gambar tidak memiliki alt text yang dapat mempengaruhi SEO dan aksesibilitas.
                  </p>
                </div>
                
                <div className="p-3 bg-blue-50 rounded-lg">
                  <h4 className="text-sm font-medium text-blue-800 mb-2">
                    Optimalkan Kecepatan Loading
                  </h4>
                  <p className="text-xs text-blue-600">
                    Kompres gambar dan minify CSS/JS untuk meningkatkan kecepatan loading.
                  </p>
                </div>
                
                <div className="p-3 bg-blue-50 rounded-lg">
                  <h4 className="text-sm font-medium text-blue-800 mb-2">
                    Gunakan Heading Structure
                  </h4>
                  <p className="text-xs text-blue-600">
                    Pastikan setiap artikel menggunakan struktur heading (H1, H2, H3) yang benar.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
