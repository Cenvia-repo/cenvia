import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Settings, 
  Globe, 
  Mail, 
  Shield, 
  Palette, 
  Database,
  Bell,
  Users
} from "lucide-react";

const generalSettingsSchema = z.object({
  siteName: z.string().min(1, "Site name is required"),
  siteDescription: z.string().min(1, "Site description is required"),
  siteUrl: z.string().url("Must be a valid URL"),
  adminEmail: z.string().email("Must be a valid email"),
  timezone: z.string(),
  language: z.string(),
  postsPerPage: z.number().min(1).max(100),
  enableComments: z.boolean(),
  moderateComments: z.boolean(),
  enableRegistration: z.boolean(),
});

const emailSettingsSchema = z.object({
  smtpHost: z.string().optional(),
  smtpPort: z.number().optional(),
  smtpUser: z.string().optional(),
  smtpPassword: z.string().optional(),
  smtpSecure: z.boolean(),
  fromEmail: z.string().email().optional().or(z.literal("")),
  fromName: z.string().optional(),
});

export default function SettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ["/api/settings"],
  });

  const generalForm = useForm<z.infer<typeof generalSettingsSchema>>({
    resolver: zodResolver(generalSettingsSchema),
    defaultValues: {
      siteName: "Langsa Post",
      siteDescription: "Portal berita terpercaya untuk informasi terkini di Langsa",
      siteUrl: "https://langsapost.com",
      adminEmail: "admin@langsapost.com",
      timezone: "Asia/Jakarta",
      language: "id",
      postsPerPage: 10,
      enableComments: true,
      moderateComments: true,
      enableRegistration: false,
    },
  });

  const emailForm = useForm<z.infer<typeof emailSettingsSchema>>({
    resolver: zodResolver(emailSettingsSchema),
    defaultValues: {
      smtpHost: "",
      smtpPort: 587,
      smtpUser: "",
      smtpPassword: "",
      smtpSecure: true,
      fromEmail: "",
      fromName: "Langsa Post",
    },
  });

  const updateSettingMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: any }) => {
      const response = await apiRequest("PUT", `/api/settings/${key}`, { value });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Berhasil",
        description: "Pengaturan berhasil diperbarui",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memperbarui pengaturan",
      });
    },
  });

  const onGeneralSubmit = async (data: z.infer<typeof generalSettingsSchema>) => {
    try {
      await Promise.all([
        updateSettingMutation.mutateAsync({ key: "siteName", value: data.siteName }),
        updateSettingMutation.mutateAsync({ key: "siteDescription", value: data.siteDescription }),
        updateSettingMutation.mutateAsync({ key: "siteUrl", value: data.siteUrl }),
        updateSettingMutation.mutateAsync({ key: "adminEmail", value: data.adminEmail }),
        updateSettingMutation.mutateAsync({ key: "timezone", value: data.timezone }),
        updateSettingMutation.mutateAsync({ key: "language", value: data.language }),
        updateSettingMutation.mutateAsync({ key: "postsPerPage", value: data.postsPerPage }),
        updateSettingMutation.mutateAsync({ key: "enableComments", value: data.enableComments }),
        updateSettingMutation.mutateAsync({ key: "moderateComments", value: data.moderateComments }),
        updateSettingMutation.mutateAsync({ key: "enableRegistration", value: data.enableRegistration }),
      ]);
    } catch (error) {
      console.error("Failed to update general settings:", error);
    }
  };

  const onEmailSubmit = async (data: z.infer<typeof emailSettingsSchema>) => {
    try {
      await Promise.all([
        updateSettingMutation.mutateAsync({ key: "smtpHost", value: data.smtpHost }),
        updateSettingMutation.mutateAsync({ key: "smtpPort", value: data.smtpPort }),
        updateSettingMutation.mutateAsync({ key: "smtpUser", value: data.smtpUser }),
        updateSettingMutation.mutateAsync({ key: "smtpPassword", value: data.smtpPassword }),
        updateSettingMutation.mutateAsync({ key: "smtpSecure", value: data.smtpSecure }),
        updateSettingMutation.mutateAsync({ key: "fromEmail", value: data.fromEmail }),
        updateSettingMutation.mutateAsync({ key: "fromName", value: data.fromName }),
      ]);
    } catch (error) {
      console.error("Failed to update email settings:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Pengaturan</h1>
        <p className="text-slate-600">Konfigurasi sistem dan preferensi</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="general" className="flex items-center gap-2" data-testid="tab-general">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Umum</span>
          </TabsTrigger>
          <TabsTrigger value="email" className="flex items-center gap-2" data-testid="tab-email">
            <Mail className="h-4 w-4" />
            <span className="hidden sm:inline">Email</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2" data-testid="tab-security">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Keamanan</span>
          </TabsTrigger>
          <TabsTrigger value="appearance" className="flex items-center gap-2" data-testid="tab-appearance">
            <Palette className="h-4 w-4" />
            <span className="hidden sm:inline">Tampilan</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2" data-testid="tab-notifications">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Notifikasi</span>
          </TabsTrigger>
          <TabsTrigger value="advanced" className="flex items-center gap-2" data-testid="tab-advanced">
            <Database className="h-4 w-4" />
            <span className="hidden sm:inline">Lanjutan</span>
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Pengaturan Umum
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...generalForm}>
                <form onSubmit={generalForm.handleSubmit(onGeneralSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={generalForm.control}
                      name="siteName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nama Situs</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Langsa Post"
                              {...field}
                              data-testid="input-site-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={generalForm.control}
                      name="siteUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>URL Situs</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="https://langsapost.com"
                              {...field}
                              data-testid="input-site-url"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={generalForm.control}
                      name="adminEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Admin</FormLabel>
                          <FormControl>
                            <Input 
                              type="email"
                              placeholder="admin@langsapost.com"
                              {...field}
                              data-testid="input-admin-email"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={generalForm.control}
                      name="postsPerPage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Artikel Per Halaman</FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                              data-testid="input-posts-per-page"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={generalForm.control}
                    name="siteDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Deskripsi Situs</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Portal berita terpercaya untuk informasi terkini di Langsa"
                            rows={3}
                            {...field}
                            data-testid="textarea-site-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={generalForm.control}
                      name="enableComments"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <FormLabel>Aktifkan Komentar</FormLabel>
                            <p className="text-sm text-slate-500">Izinkan pengunjung memberikan komentar</p>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-enable-comments"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={generalForm.control}
                      name="moderateComments"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <FormLabel>Moderasi Komentar</FormLabel>
                            <p className="text-sm text-slate-500">Komentar harus disetujui terlebih dahulu</p>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-moderate-comments"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={updateSettingMutation.isPending}
                    data-testid="button-save-general"
                  >
                    {updateSettingMutation.isPending ? "Menyimpan..." : "Simpan Pengaturan"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Pengaturan Email
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...emailForm}>
                <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={emailForm.control}
                      name="smtpHost"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SMTP Host</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="smtp.gmail.com"
                              {...field}
                              data-testid="input-smtp-host"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={emailForm.control}
                      name="smtpPort"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SMTP Port</FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              placeholder="587"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              data-testid="input-smtp-port"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={emailForm.control}
                      name="smtpUser"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SMTP Username</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="your-email@gmail.com"
                              {...field}
                              data-testid="input-smtp-user"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={emailForm.control}
                      name="smtpPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SMTP Password</FormLabel>
                          <FormControl>
                            <Input 
                              type="password"
                              placeholder="your-password"
                              {...field}
                              data-testid="input-smtp-password"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={emailForm.control}
                      name="fromEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>From Email</FormLabel>
                          <FormControl>
                            <Input 
                              type="email"
                              placeholder="noreply@langsapost.com"
                              {...field}
                              data-testid="input-from-email"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={emailForm.control}
                      name="fromName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>From Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Langsa Post"
                              {...field}
                              data-testid="input-from-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={emailForm.control}
                    name="smtpSecure"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <FormLabel>SSL/TLS</FormLabel>
                          <p className="text-sm text-slate-500">Gunakan koneksi aman</p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-smtp-secure"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-3">
                    <Button 
                      type="submit" 
                      disabled={updateSettingMutation.isPending}
                      data-testid="button-save-email"
                    >
                      {updateSettingMutation.isPending ? "Menyimpan..." : "Simpan Pengaturan"}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline"
                      data-testid="button-test-email"
                    >
                      Test Koneksi
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Other tabs with placeholder content */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Pengaturan Keamanan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-slate-500">
                <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Pengaturan keamanan akan ditampilkan di sini</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Pengaturan Tampilan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-slate-500">
                <Palette className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Pengaturan tampilan akan ditampilkan di sini</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Pengaturan Notifikasi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-slate-500">
                <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Pengaturan notifikasi akan ditampilkan di sini</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Pengaturan Lanjutan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-slate-500">
                <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Pengaturan lanjutan akan ditampilkan di sini</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
