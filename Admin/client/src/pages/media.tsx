import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import FileUpload from "@/components/ui/file-upload";
import { Upload, Image, Video, FileText, Trash2, Download, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import type { Media } from "@shared/schema";

export default function MediaPage() {
  const [filters, setFilters] = useState({
    mimeType: "",
    page: 1,
    limit: 20
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: mediaData, isLoading } = useQuery({
    queryKey: ["/api/media", { ...filters }],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/media/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/media"] });
      toast({
        title: "Berhasil",
        description: "File berhasil dihapus",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal menghapus file",
      });
    },
  });

  const handleDelete = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus file ini?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleUploadSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/media"] });
    toast({
      title: "Berhasil",
      description: "File berhasil diupload",
    });
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) return <Image className="h-5 w-5" />;
    if (mimeType.startsWith("video/")) return <Video className="h-5 w-5" />;
    return <FileText className="h-5 w-5" />;
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ["B", "KB", "MB", "GB"];
    if (bytes === 0) return "0 B";
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + " " + sizes[i];
  };

  const totalPages = Math.ceil((mediaData?.total || 0) / filters.limit);
  const startItem = (filters.page - 1) * filters.limit + 1;
  const endItem = Math.min(filters.page * filters.limit, mediaData?.total || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Media Library</h1>
          <p className="text-slate-600">Kelola file gambar, video, dan dokumen</p>
        </div>
        <div className="flex items-center gap-2">
          <Image className="h-5 w-5 text-slate-600" />
          <span className="text-lg font-semibold text-slate-800">
            {mediaData?.total || 0} File
          </span>
        </div>
      </div>

      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload File
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FileUpload onUploadSuccess={handleUploadSuccess} />
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select 
              value={filters.mimeType} 
              onValueChange={(value) => setFilters({ ...filters, mimeType: value, page: 1 })}
            >
              <SelectTrigger data-testid="select-file-type">
                <SelectValue placeholder="Semua Tipe File" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Tipe File</SelectItem>
                <SelectItem value="image">Gambar</SelectItem>
                <SelectItem value="video">Video</SelectItem>
                <SelectItem value="application">Dokumen</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button 
                onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/media"] })}
                variant="outline"
                className="flex-1"
                data-testid="button-refresh-media"
              >
                Refresh
              </Button>
              <Button 
                onClick={() => setFilters({ mimeType: "", page: 1, limit: 20 })}
                variant="ghost"
                data-testid="button-reset-filters"
              >
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Media Grid */}
      <Card>
        <CardHeader>
          <CardTitle>File Gallery</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-square bg-slate-200 rounded-lg animate-pulse"></div>
              ))}
            </div>
          ) : (
            <>
              {mediaData?.media?.length === 0 ? (
                <div className="text-center py-12">
                  <Image className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-800 mb-2">Belum ada file</h3>
                  <p className="text-slate-600 mb-4">Upload file pertama Anda untuk memulai</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {mediaData?.media?.map((media: Media) => (
                    <Card key={media.id} className="group hover:shadow-md transition-shadow">
                      <CardContent className="p-3">
                        <div className="aspect-square bg-slate-100 rounded-lg mb-3 overflow-hidden relative">
                          {media.mimeType.startsWith("image/") ? (
                            <img 
                              src={media.url} 
                              alt={media.alt || media.originalName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              {getFileIcon(media.mimeType)}
                            </div>
                          )}
                          
                          {/* Overlay actions */}
                          <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-white hover:bg-white hover:bg-opacity-20"
                              data-testid={`button-view-${media.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-white hover:bg-white hover:bg-opacity-20"
                              onClick={() => window.open(media.url, '_blank')}
                              data-testid={`button-download-${media.id}`}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-white hover:bg-white hover:bg-opacity-20"
                              onClick={() => handleDelete(media.id)}
                              data-testid={`button-delete-${media.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="text-sm font-medium text-slate-800 truncate mb-1">
                            {media.originalName}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {formatFileSize(media.size)}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(media.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {(mediaData?.total || 0) > 0 && (
                <div className="flex items-center justify-between mt-6">
                  <div className="text-sm text-slate-600">
                    Menampilkan {startItem} hingga {endItem} dari {mediaData?.total || 0} file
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
