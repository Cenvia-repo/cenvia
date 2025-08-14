import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import UserForm from "@/components/users/user-form";
import { Plus, Edit, Trash2, Users, UserCheck, UserX, ChevronLeft, ChevronRight } from "lucide-react";
import type { User } from "@shared/schema";

export default function UsersPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [filters, setFilters] = useState({
    role: "",
    isActive: "",
    page: 1,
    limit: 10
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: users, isLoading } = useQuery({
    queryKey: ["/api/users", { ...filters }],
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "Berhasil",
        description: "Pengguna berhasil dihapus",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal menghapus pengguna",
      });
    },
  });

  const toggleUserStatusMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const response = await apiRequest("PUT", `/api/users/${id}`, { isActive });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "Berhasil",
        description: "Status pengguna berhasil diperbarui",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memperbarui status pengguna",
      });
    },
  });

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus pengguna ini?")) {
      deleteUserMutation.mutate(id);
    }
  };

  const handleToggleStatus = (user: User) => {
    toggleUserStatusMutation.mutate({ id: user.id, isActive: !user.isActive });
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingUser(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    queryClient.invalidateQueries({ queryKey: ["/api/users"] });
    toast({
      title: "Berhasil",
      description: editingUser ? "Pengguna berhasil diperbarui" : "Pengguna berhasil dibuat",
    });
  };

  const getRoleBadge = (role: string) => {
    const roleConfig = {
      admin: { label: "Administrator", className: "bg-red-100 text-red-800" },
      editor: { label: "Editor", className: "bg-blue-100 text-blue-800" },
      reporter: { label: "Reporter", className: "bg-green-100 text-green-800" },
    };
    
    const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.reporter;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  // Mock pagination data since the API doesn't return pagination info for users
  const totalUsers = users?.length || 0;
  const totalPages = Math.ceil(totalUsers / filters.limit);
  const startItem = (filters.page - 1) * filters.limit + 1;
  const endItem = Math.min(filters.page * filters.limit, totalUsers);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Manajemen Pengguna</h1>
          <p className="text-slate-600">Kelola reporter, editor, dan administrator</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-slate-600" />
            <span className="text-lg font-semibold text-slate-800">
              {totalUsers} Pengguna
            </span>
          </div>
          <Button 
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2"
            data-testid="button-create-user"
          >
            <Plus className="h-4 w-4" />
            Pengguna Baru
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select 
              value={filters.role} 
              onValueChange={(value) => setFilters({ ...filters, role: value, page: 1 })}
            >
              <SelectTrigger data-testid="select-role">
                <SelectValue placeholder="Semua Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Role</SelectItem>
                <SelectItem value="admin">Administrator</SelectItem>
                <SelectItem value="editor">Editor</SelectItem>
                <SelectItem value="reporter">Reporter</SelectItem>
              </SelectContent>
            </Select>

            <Select 
              value={filters.isActive} 
              onValueChange={(value) => setFilters({ ...filters, isActive: value, page: 1 })}
            >
              <SelectTrigger data-testid="select-status">
                <SelectValue placeholder="Semua Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="true">Aktif</SelectItem>
                <SelectItem value="false">Nonaktif</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button 
                onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/users"] })}
                variant="outline"
                className="flex-1"
                data-testid="button-refresh-users"
              >
                Refresh
              </Button>
              <Button 
                onClick={() => setFilters({ role: "", isActive: "", page: 1, limit: 10 })}
                variant="ghost"
                data-testid="button-reset-filters"
              >
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Pengguna</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-16 bg-slate-200 rounded animate-pulse"></div>
              ))}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pengguna</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Login Terakhir</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {totalUsers === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                          Tidak ada pengguna ditemukan
                        </TableCell>
                      </TableRow>
                    ) : (
                      users?.map((user: User) => (
                        <TableRow key={user.id} className="hover:bg-slate-50">
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={user.avatar} alt={user.fullName} />
                                <AvatarFallback>
                                  {user.fullName.split(" ").map(n => n[0]).join("").toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="text-sm font-medium text-slate-800">
                                  {user.fullName}
                                </div>
                                <div className="text-xs text-slate-500">
                                  @{user.username}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-slate-800">{user.email}</div>
                          </TableCell>
                          <TableCell>
                            {getRoleBadge(user.role)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {user.isActive ? (
                                <Badge className="bg-emerald-100 text-emerald-800">
                                  <UserCheck className="h-3 w-3 mr-1" />
                                  Aktif
                                </Badge>
                              ) : (
                                <Badge className="bg-red-100 text-red-800">
                                  <UserX className="h-3 w-3 mr-1" />
                                  Nonaktif
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-slate-500">
                              {user.lastLogin 
                                ? new Date(user.lastLogin).toLocaleDateString()
                                : "Belum pernah login"
                              }
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(user)}
                                data-testid={`button-edit-${user.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleToggleStatus(user)}
                                className={user.isActive ? "text-amber-600 hover:text-amber-900" : "text-emerald-600 hover:text-emerald-900"}
                                data-testid={`button-toggle-${user.id}`}
                              >
                                {user.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(user.id)}
                                className="text-red-600 hover:text-red-900"
                                data-testid={`button-delete-${user.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalUsers > 0 && (
                <div className="flex items-center justify-between mt-6">
                  <div className="text-sm text-slate-600">
                    Menampilkan {startItem} hingga {endItem} dari {totalUsers} pengguna
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                      disabled={filters.page <= 1}
                      data-testid="button-prev-page"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Sebelumnya
                    </Button>
                    
                    <div className="flex items-center space-x-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const pageNum = i + 1;
                        return (
                          <Button
                            key={pageNum}
                            variant={filters.page === pageNum ? "default" : "outline"}
                            size="sm"
                            onClick={() => setFilters({ ...filters, page: pageNum })}
                            data-testid={`button-page-${pageNum}`}
                          >
                            {pageNum}
                          </Button>
                        );
                      })}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                      disabled={filters.page >= totalPages}
                      data-testid="button-next-page"
                    >
                      Selanjutnya
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* User Form Modal */}
      {showForm && (
        <UserForm
          user={editingUser}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
}
