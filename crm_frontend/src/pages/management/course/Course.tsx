import type { RootState } from "@/app/store";
import CourseCreate from "@/components/management-pages/_course/CourseCreate";
import CourseEdit from "@/components/management-pages/_course/CourseEdit";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import { useGetAllCoursesQuery } from "@/features/courses/courseApi";
import { useSelector, useDispatch } from "react-redux";
import { setBranchId } from "@/features/branchs/branchSlice";
import CourseCategory from "./CourseCategory";
import CourseDelete from "@/components/management-pages/_course/CourseDelete";

import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useCreateCourseCategoryMutation } from "@/features/course-category/course-categoryApi";
import { toast } from "sonner";
import { Plus, RefreshCw } from "lucide-react";
import { useLocation } from "react-router-dom";

export default function Course() {
  const dispatch = useDispatch();
  const location = useLocation();
  const isActive = location.pathname.endsWith("/courses");
  
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createCategory] = useCreateCourseCategoryMutation();
  const [newName, setNewName] = useState("");
  const handleCreate = async () => {
    if (!newName.trim())
      return toast.error("Kategoriya nomi bo'sh bo'lishi mumkin emas");
    try {
      await createCategory({ name: newName, branchId: 1 }).unwrap();
      toast.success("Kategoriya muvaffaqiyatli qo'shildi");
      setNewName("");
      setIsCreateOpen(false);
    } catch (e) {
      toast.error("Xatolik yuz berdi");
    }
  };
  // Kurslarni olish (branchId bo'yicha) - faqat aktiv tabda
  const { data, isLoading, isError, refetch } = useGetAllCoursesQuery(branchId, {
    skip: !branchId || !isActive,
  });
  const courses = data?.data || [];

  // Qayta yuklash funksiyasi
  const handleRefresh = () => {
    refetch();
  };

  return (
    <div>
      <div className="bg-white rounded-[10px] p-[24px] shadow-sm">
        <div className="flex items-center justify-between mb-[18px]">
          <div className="flex items-center gap-3">
            <h2 className="text-[18px] text-[#101828] font-[600]">Kurslar</h2>
            <button
              onClick={handleRefresh}
              className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
              title="Qayta yuklash"
            >
              <RefreshCw size="16" />
            </button>
          </div>
          <CourseCreate />
        </div>

        <div className="mt-4">
          <CourseCategory branchId={branchId!} />
        </div>
      </div>
    </div>
  );
}
