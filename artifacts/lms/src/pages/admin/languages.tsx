import { useListLanguages, useDeleteLanguage, getListLanguagesQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, Edit } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminLanguages() {
  const { data: languages, isLoading } = useListLanguages();
  const deleteLang = useDeleteLanguage();
  const queryClient = useQueryClient();

  const handleDelete = (slug: string) => {
    if (confirm("Are you sure?")) {
      deleteLang.mutate({ slug }, {
        onSuccess: () => {
          toast.success("Language deleted");
          queryClient.invalidateQueries({ queryKey: getListLanguagesQueryKey() });
        }
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Languages</h1>
          <p className="text-muted-foreground mt-1">Manage programming languages.</p>
        </div>
        <Button>Add Language</Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Icon</TableHead>
              <TableHead>Courses</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  <Skeleton className="h-8 w-full" />
                </TableCell>
              </TableRow>
            ) : languages?.map((lang) => (
              <TableRow key={lang.id}>
                <TableCell className="font-medium flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: lang.color }} />
                  {lang.name}
                </TableCell>
                <TableCell>{lang.slug}</TableCell>
                <TableCell>{lang.icon}</TableCell>
                <TableCell>{lang.courseCount}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon"><Edit className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(lang.slug)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}