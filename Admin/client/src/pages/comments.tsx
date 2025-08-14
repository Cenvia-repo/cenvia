import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CheckCircle, XCircle, Eye, Trash2, MessageSquare, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import type { Comment } from "@shared/schema";

export default function Comments() {
  const [filters, setFilters] = useState({
    status: "",
    articleId: "",
    page: 1,
    limit: 10
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: commentsData, isLoading } = useQuery({
    queryKey: ["/api/comments", { ...filters }],
  });

  const { data: articles } = useQuery({
    queryKey: ["/api/articles", { limit: 100 }],
  });

  const updateCommentMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PUT", `/api/comments/${id}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/comments"] });
      toast({
        title: "Berhasil",
        description: "Status komentar berhasil diperbarui",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memperbarui status komentar",
      });
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/comments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/comments"] });
      toast({
        title: "Berhasil",
        description: "Komentar berhasil dihapus",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal menghapus komentar",
      });
    },
  });

  const handleStatusChange = (commentId: string, newStatus: string) => {
    updateCommentMutation.mutate({ id: commentId, status: newStatus });
  };

  const handleDelete = (commentId: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus komentar ini?")) {
      deleteCommentMutation.mutate(commentId);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: "Pending", className: "bg-amber-100 text-amber-800" },
      approved: { label: "Disetujui", className: "bg-emerald-100 text-emerald-800" },
      rejected: { label: "Ditolak", className: "bg-red-100 text-red-800" },
      spam: { label: "Spam", className: "bg-red-100 text-red-800" },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const totalPages = Math.ceil((commentsData?.total || 0) / filters.limit);
  const startItem = (filters.page - 1) * filters.limit + 1;
  const endItem = Math.min(filters.page * filters.limit, commentsData?.total || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Moderasi Komentar</h1>
          <p className="text-slate-600">Kelola dan moderasi komentar dari pembaca</p>
        </div>
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-slate-600" />
          <span className="text-lg font-semibold text-slate-800">
            {commentsData?.total || 0} Total
          </span>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select 
              value={filters.status} 
              onValueChange={(value) => setFilters({ ...filters, status: value, page: 1 })}
            >
              <SelectTrigger data-testid="select-comment-status">
                <SelectValue placeholder="Semua Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Disetujui</SelectItem>
                <SelectItem value="rejected">Ditolak</SelectItem>
                <SelectItem value="spam">Spam</SelectItem>
              </SelectContent>
            </Select>

            <Select 
              value={filters.articleId} 
              onValueChange={(value) => setFilters({ ...filters, articleId: value, page: 1 })}
            >
              <SelectTrigger data-testid="select-article">
                <SelectValue placeholder="Semua Artikel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Artikel</SelectItem>
                {articles?.articles?.map((article: any) => (
                  <SelectItem key={article.id} value={article.id}>
                    {article.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button 
              onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/comments"] })}
              variant="outline"
              data-testid="button-refresh-comments"
            >
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Comments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Komentar</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-20 bg-slate-200 rounded animate-pulse"></div>
              ))}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Komentar</TableHead>
                      <TableHead>Artikel</TableHead>
                      <TableHead>Penulis</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {commentsData?.comments?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                          Tidak ada komentar ditemukan
                        </TableCell>
                      </TableRow>
                    ) : (
                      commentsData?.comments?.map((comment: Comment) => (
                        <TableRow key={comment.id} className="hover:bg-slate-50">
                          <TableCell className="max-w-md">
                            <div>
                              <p className="text-sm text-slate-800 line-clamp-3">
                                {comment.content}
                              </p>
                              {comment.parentId && (
                                <span className="text-xs text-slate-500 italic">
                                  Balasan komentar
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-slate-800 truncate max-w-xs">
                              {(comment as any).article?.title || "Artikel tidak ditemukan"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="text-sm font-medium text-slate-800">
                                {comment.authorName}
                              </div>
                              <div className="text-xs text-slate-500">
                                {comment.authorEmail}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(comment.status)}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-slate-500 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(comment.createdAt).toLocaleDateString()}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              {comment.status === "pending" && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleStatusChange(comment.id, "approved")}
                                    className="text-emerald-600 hover:text-emerald-900"
                                    data-testid={`button-approve-${comment.id}`}
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleStatusChange(comment.id, "rejected")}
                                    className="text-red-600 hover:text-red-900"
                                    data-testid={`button-reject-${comment.id}`}
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                data-testid={`button-view-${comment.id}`}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(comment.id)}
                                className="text-red-600 hover:text-red-900"
                                data-testid={`button-delete-${comment.id}`}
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
              {(commentsData?.total || 0) > 0 && (
                <div className="flex items-center justify-between mt-6">
                  <div className="text-sm text-slate-600">
                    Menampilkan {startItem} hingga {endItem} dari {commentsData?.total || 0} komentar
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
    </div>
  );
}
