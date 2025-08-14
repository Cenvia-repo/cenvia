import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import ArticleForm from "@/components/articles/article-form";
import ArticleTable from "@/components/articles/article-table";
import { Plus, Search } from "lucide-react";
import type { Article } from "@shared/schema";

export default function Articles() {
  const [showForm, setShowForm] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    categoryId: "",
    authorId: "",
    page: 1,
    limit: 10
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: articlesData, isLoading } = useQuery({
    queryKey: ["/api/articles", { ...filters }],
  });

  const { data: categories } = useQuery({
    queryKey: ["/api/categories", { isActive: true }],
  });

  const { data: users } = useQuery({
    queryKey: ["/api/users"],
  });

  const deleteArticleMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/articles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "Berhasil",
        description: "Artikel berhasil dihapus",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal menghapus artikel",
      });
    },
  });

  const handleEdit = (article: Article) => {
    setEditingArticle(article);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus artikel ini?")) {
      deleteArticleMutation.mutate(id);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingArticle(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
    toast({
      title: "Berhasil",
      description: editingArticle ? "Artikel berhasil diperbarui" : "Artikel berhasil dibuat",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Manajemen Artikel</h1>
          <p className="text-slate-600">Kelola semua artikel dan konten berita</p>
        </div>
        <Button 
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2"
          data-testid="button-create-article"
        >
          <Plus className="h-4 w-4" />
          Artikel Baru
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Cari artikel..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                className="pl-10"
                data-testid="input-search-articles"
              />
            </div>
            
            <Select 
              value={filters.status} 
              onValueChange={(value) => setFilters({ ...filters, status: value, page: 1 })}
            >
              <SelectTrigger data-testid="select-status">
                <SelectValue placeholder="Semua Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="review">Review</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>

            <Select 
              value={filters.categoryId} 
              onValueChange={(value) => setFilters({ ...filters, categoryId: value, page: 1 })}
            >
              <SelectTrigger data-testid="select-category">
                <SelectValue placeholder="Semua Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                {categories?.map((category: any) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select 
              value={filters.authorId} 
              onValueChange={(value) => setFilters({ ...filters, authorId: value, page: 1 })}
            >
              <SelectTrigger data-testid="select-author">
                <SelectValue placeholder="Semua Penulis" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Penulis</SelectItem>
                {users?.map((user: any) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button 
                onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/articles"] })}
                variant="outline"
                className="flex-1"
                data-testid="button-filter"
              >
                Filter
              </Button>
              <Button 
                onClick={() => setFilters({
                  search: "",
                  status: "",
                  categoryId: "",
                  authorId: "",
                  page: 1,
                  limit: 10
                })}
                variant="ghost"
                data-testid="button-reset-filters"
              >
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Articles Table */}
      <ArticleTable
        articles={articlesData?.articles || []}
        total={articlesData?.total || 0}
        loading={isLoading}
        page={filters.page}
        limit={filters.limit}
        onPageChange={(page) => setFilters({ ...filters, page })}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Article Form Modal */}
      {showForm && (
        <ArticleForm
          article={editingArticle}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
}
