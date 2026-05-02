import { useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import {
  useGetAllCourseCategoriesQuery,
  useCreateCourseCategoryMutation,
  useUpdateCourseCategoryMutation,
  useDeleteCourseCategoryMutation,
} from "@/features/course-category/course-categoryApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Pencil, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function CourseCategory() {
  const { branchId } = useAuth();

  // 🔹 RTK Query hooks
  const { data, isLoading, isError } = useGetAllCourseCategoriesQuery(
    branchId,
    { skip: !branchId },
  );
  const [updateCategory] = useUpdateCourseCategoryMutation();
  const [deleteCategory] = useDeleteCourseCategoryMutation();

  // 🔹 Local state

  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  // ✅ Create

  // ✏️ Update
  const handleUpdate = async () => {
    if (!editId) return;
    try {
      await updateCategory({ id: editId, body: { name: editName } }).unwrap();
      toast.success("Kategoriya tahrirlandi");
      setEditId(null);
    } catch {
      toast.error("Yangilashda xatolik yuz berdi");
    }
  };

  // 🗑 Delete
  const handleDelete = async (id: number) => {
    if (!confirm("Rostdan ham o'chirmoqchimisiz?")) return;
    try {
      await deleteCategory(id).unwrap();
      toast.success("Kategoriya o'chirildi");
    } catch {
      toast.error("O'chirishda xatolik");
    }
  };

  if (isLoading) return <p className="p-4">Yuklanmoqda...</p>;

  return (
    <div className="p-6">
      {/* List */}
      <div className="bg-white rounded-xl shadow p-4">
        {data?.data?.length ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b">
                <th className="py-2 px-2">#</th>
                <th className="py-2 px-2">Nomi</th>
                <th className="py-2 px-2 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((cat, i) => (
                <tr key={cat.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-2">{i + 1}</td>
                  <td className="py-2 px-2">{cat.name}</td>
                  <td className="py-2 px-2 text-right space-x-2">
                    {/* Edit */}
                    <Dialog
                      open={editId === cat.id}
                      onOpenChange={(open) => {
                        if (!open) {
                          setEditId(null);
                        } else {
                          setEditId(cat.id);
                          setEditName(cat.name);
                        }
                      }}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            setEditId(cat.id);
                            setEditName(cat.name);
                          }}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Tahrirlash</DialogTitle>
                        </DialogHeader>
                        <div className="flex gap-2 mt-2">
                          <Input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleUpdate();
                            }}
                          />
                          <Button onClick={handleUpdate}>Saqlash</Button>
                        </div>
                      </DialogContent>
                    </Dialog>

                    {/* Delete */}
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => handleDelete(cat.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500 text-center py-6">
            Hech qanday kategoriya topilmadi
          </p>
        )}
      </div>
    </div>
  );
}
