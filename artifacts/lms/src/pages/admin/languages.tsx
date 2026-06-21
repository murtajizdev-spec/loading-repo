import { useState } from "react";
import {
  useListLanguages,
  useCreateLanguage,
  useUpdateLanguage,
  useDeleteLanguage,
  getListLanguagesQueryKey,
} from "@workspace/api-client-react";
import type { Language } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, Edit, Plus } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

const emptyForm = () => ({
  name: "",
  slug: "",
  description: "",
  color: "#3b82f6",
  icon: "",
});

export default function AdminLanguages() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLang, setEditingLang] = useState<Language | null>(null);
  const [form, setForm] = useState(emptyForm());

  const queryClient = useQueryClient();
  const { data: languages, isLoading } = useListLanguages();
  const createLang = useCreateLanguage();
  const updateLang = useUpdateLanguage();
  const deleteLang = useDeleteLanguage();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListLanguagesQueryKey() });

  const openCreate = () => {
    setEditingLang(null);
    setForm(emptyForm());
    setDialogOpen(true);
  };

  const openEdit = (lang: Language) => {
    setEditingLang(lang);
    setForm({
      name: lang.name,
      slug: lang.slug,
      description: lang.description ?? "",
      color: lang.color,
      icon: lang.icon,
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    const payload = { ...form, description: form.description || undefined };
    if (editingLang) {
      updateLang.mutate(
        { slug: editingLang.slug, data: payload },
        {
          onSuccess: () => { toast.success("Language updated"); invalidate(); setDialogOpen(false); },
          onError: () => toast.error("Failed to update language"),
        }
      );
    } else {
      createLang.mutate(
        { data: payload },
        {
          onSuccess: () => { toast.success("Language created"); invalidate(); setDialogOpen(false); },
          onError: () => toast.error("Failed to create language"),
        }
      );
    }
  };

  const handleDelete = (lang: Language) => {
    if (!confirm(`Delete "${lang.name}"? This will also remove its courses.`)) return;
    deleteLang.mutate(
      { slug: lang.slug },
      {
        onSuccess: () => { toast.success("Language deleted"); invalidate(); },
        onError: () => toast.error("Failed to delete language"),
      }
    );
  };

  const field = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Languages</h1>
          <p className="text-muted-foreground mt-1">Manage programming languages.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Add Language
        </Button>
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
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}><Skeleton className="h-8 w-full" /></TableCell>
                </TableRow>
              ))
            ) : languages?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No languages yet. Click "Add Language" to create one.
                </TableCell>
              </TableRow>
            ) : languages?.map((lang) => (
              <TableRow key={lang.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: lang.color }} />
                    {lang.name}
                  </div>
                </TableCell>
                <TableCell className="font-mono text-sm">{lang.slug}</TableCell>
                <TableCell>{lang.icon}</TableCell>
                <TableCell>{lang.courseCount}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(lang)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(lang)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingLang ? "Edit Language" : "Add Language"}</DialogTitle>
            <DialogDescription>Fill in the fields below to {editingLang ? "update this" : "create a new"} programming language.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lang-name">Name *</Label>
                <Input id="lang-name" value={form.name} onChange={field("name")} placeholder="Python" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lang-slug">Slug *</Label>
                <Input id="lang-slug" value={form.slug} onChange={field("slug")} placeholder="python" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lang-icon">Icon <span className="text-muted-foreground text-xs">(emoji or code)</span></Label>
                <Input id="lang-icon" value={form.icon} onChange={field("icon")} placeholder="🐍" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lang-color">Color</Label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={form.color}
                    onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                    className="w-10 h-10 rounded cursor-pointer border border-input"
                  />
                  <Input value={form.color} onChange={field("color")} className="font-mono" placeholder="#3b82f6" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lang-desc">Description <span className="text-muted-foreground text-xs">(optional)</span></Label>
              <Textarea id="lang-desc" value={form.description} onChange={field("description")} rows={2} placeholder="A high-level, general-purpose programming language..." />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSave}
              disabled={!form.name || !form.slug || createLang.isPending || updateLang.isPending}
            >
              {createLang.isPending || updateLang.isPending ? "Saving..." : editingLang ? "Save Changes" : "Create Language"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
