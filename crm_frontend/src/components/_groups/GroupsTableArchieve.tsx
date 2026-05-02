"use client";

import { Badge } from "@/components/ui/badge";
import { RotateCcw, Trash2, Archive } from "lucide-react";
import {
  useGetArchivedGroupsQuery,
  useUpdateGroupStatusMutation,
  useDeleteGroupMutation
} from "@/features/group/groupApi";
import GroupDeleteConfirmModal from "./GroupDeleteConfirmModal";
import { BASE_URL_FILE } from "@/lib/constants";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import EmptyData from "../ui/EmptyData";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatDate } from "@/lib/helpers/ui";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
// We'll create this

export default function GroupsTableArchive() {
  // 🔹 Auth context'dagi ma'lumotlar
  const { role, branchId: userBranchId } = useAuth();

  // 🔹 Redux'dagi tanlangan branch
  const selectedBranchId = useSelector(
    (state: RootState) => state.branch.branchId
  );

  const { branchId } = useAuth();

  const {
    data: archivedGroupData,
    error,
    isLoading,
    refetch,
  } = useGetArchivedGroupsQuery({ branchId });

  const [restoreOpen, setRestoreOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const [updateGroupStatus] = useUpdateGroupStatusMutation();
  const [deleteGroup, { isLoading: deleteLoading }] = useDeleteGroupMutation();

  const handleRestore = async (groupId: number, groupName: string) => {
    try {
      await updateGroupStatus({ id: groupId, status: "ACTIVE" }).unwrap();
      toast.success(`${groupName} guruh muvaffaqiyatli qaytarildi`);
      refetch();
    } catch (error) {
      console.error("Restore error:", error);
      toast.error("Guruhni qaytarishda xatolik yuz berdi");
    }
  };

  const handleDeleteClick = (groupId: number, groupName: string) => {
    setSelectedGroup({ id: groupId, name: groupName });
    setDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedGroup) return;

    try {
      await deleteGroup(selectedGroup.id).unwrap();
      toast.success(`${selectedGroup.name} guruh butunlay o'chirildi`);
      setDeleteOpen(false);
      setSelectedGroup(null);
      refetch();
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Guruhni o'chirishda xatolik yuz berdi");
    }
  };

  useEffect(() => {
    refetch();
  }, [refetch, branchId]);

  const getDaysOfWeek = (days: number[]): string => {
    const dayNames = [
      "Yakshanba",
      "Dushanba",
      "Seshanba",
      "Chorshanba",
      "Payshanba",
      "Juma",
      "Shanba",
    ];
    return days.map((day) => dayNames[day] || `Kun ${day}`).join(", ");
  };

  const formatTime = (timeString: string): string => {
    try {
      const time = timeString.split("T")[1].substring(0, 5);
      return time;
    } catch {
      return "Vaqt ko'rsatilmagan";
    }
  };

  if (isLoading) {
    return (
      <div className="w-full mt-4">
        <div className="border rounded-lg overflow-hidden bg-white shadow-sm p-8 text-center">
          <div className="text-gray-600">
            Arxivlangan guruhlar yuklanmoqda...
          </div>
        </div>
      </div>
    );
  }

  if (error) return <EmptyData />;

  const groups = (archivedGroupData?.data || []).filter(
    (g) => g.status !== "DELETE"
  );

  return (
    <div className="w-full mt-4">
      <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead className="bg-gray-50 border-b">
              <tr className="text-[10px] sm:text-xs text-gray-600">
                <th className="px-2 sm:px-4 py-3 font-medium">Status</th>
                <th className="px-2 sm:px-4 py-3 font-medium">Guruh</th>
                <th className="px-2 sm:px-4 py-3 font-medium">Kurs</th>
                <th className="px-2 sm:px-4 py-3 font-medium hidden lg:table-cell">Davomiyligi</th>
                <th className="px-2 sm:px-4 py-3 font-medium">Dars vaqti</th>
                <th className="px-2 sm:px-4 py-3 font-medium hidden xl:table-cell">Xona</th>
                <th className="px-2 sm:px-4 py-3 font-medium">O'qituvchi</th>
                <th className="px-2 sm:px-4 py-3 font-medium">Talabalar</th>
                <th className="px-2 sm:px-4 py-3 font-medium hidden lg:table-cell">Arxiv sanasi</th>
                <th className="px-2 sm:px-4 py-3 font-medium">Amallar</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {groups.map((group) => (
                <tr
                  key={group.id}
                  className="hover:bg-gray-50 transition-colors bg-gray-50">
                  {/* 🔹 Status */}
                  <td className="px-2 sm:px-4 py-2 sm:py-3">
                    <Badge
                      variant="destructive"
                      className="text-[10px] sm:text-xs bg-red-100 text-red-700 border-red-200">
                      <Archive size={10} className="mr-1" />
                      ARCHIVED
                    </Badge>
                  </td>

                  {/* 🔹 Guruh nomi */}
                  <td className="px-2 sm:px-4 py-2 sm:py-3">
                    <span className="text-xs sm:text-sm font-medium text-gray-900">
                      {group.name}
                    </span>
                  </td>

                  {/* 🔹 Kurs */}
                  <td className="px-2 sm:px-4 py-2 sm:py-3">
                    <Badge
                      variant="outline"
                      className="text-[10px] sm:text-xs font-normal text-purple-600 border-purple-300 bg-purple-50">
                      {group.course?.name || "Noma'lum"}
                    </Badge>
                  </td>

                  {/* 🔹 Davomiylik */}
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-700 hidden lg:table-cell">
                    <p>{group.course?.durationMinut || 0} min</p>
                    <p className="text-[10px] text-gray-500">
                      {formatDate(group.startDate)} - {formatDate(group.endDate)}
                    </p>
                  </td>

                  {/* 🔹 Dars vaqti */}
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-700">
                    <p>{formatTime(group.startTime)}</p>
                    <p className="text-[10px] text-gray-500">
                      {getDaysOfWeek(group.days)}
                    </p>
                  </td>

                  {/* 🔹 Xona */}
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-700 hidden xl:table-cell">
                    {group.room?.name || "Noma'lum"}
                  </td>

                  {/* 🔹 O'qituvchilar */}
                  <td className="px-2 sm:px-4 py-2 sm:py-3">
                    <div className="flex flex-wrap items-center gap-1">
                      {group.teachers?.length ? (
                        group.teachers.slice(0, 2).map((teacher: any) => (
                          <div
                            key={teacher.id}
                            className="flex items-center gap-1 border px-1 py-0.5 rounded-md">
                            <Avatar className="w-3.5 h-3.5 sm:w-4 sm:h-4">
                              <AvatarImage
                                src={teacher.photo ? `${BASE_URL_FILE}/${teacher.photo}` : ""}
                              />
                              <AvatarFallback className="text-[8px]">
                                {teacher.fullname?.charAt(0).toUpperCase() || "?"}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-[10px] sm:text-xs">
                              {teacher.fullname?.split(" ")[0] || "Noma'lum"}
                            </span>
                          </div>
                        ))
                      ) : (
                        <span className="text-[10px] sm:text-xs text-gray-500">—</span>
                      )}
                    </div>
                  </td>

                  {/* 🔹 Talabalar soni */}
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-700">
                    {group.student_count || 0}
                  </td>

                  {/* 🔹 Arxiv sanasi */}
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-700 hidden lg:table-cell">
                    {group.archivedAt ? formatDate(group.archivedAt) : "Noma'lum"}
                  </td>

                  {/* 🔹 Actions */}
                  <td className="px-2 sm:px-4 py-2 sm:py-3">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <button
                        onClick={() => handleRestore(group.id, group.name)}
                        className="p-1.5 sm:p-2 hover:bg-green-50 rounded-md transition-colors text-green-600"
                        title="Qaytarish">
                        <RotateCcw size={15} className="sm:w-[18px] sm:h-[18px]" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(group.id, group.name)}
                        className="p-1.5 sm:p-2 hover:bg-red-50 rounded-md transition-colors text-red-600"
                        title="Butunlay o'chirish">
                        <Trash2 size={15} className="sm:w-[18px] sm:h-[18px]" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 🔹 No archived groups message */}
      {groups.length === 0 && (
        <div className="mt-6 border rounded-lg p-8 text-center bg-white">
          <Archive className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700">
            Arxivlangan guruhlar topilmadi
          </h3>
          <p className="text-gray-500 mt-2">
            Hozirda arxivlangan guruhlar mavjud emas
          </p>
        </div>
      )}

      <GroupDeleteConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
        groupName={selectedGroup?.name || ""}
        isLoading={deleteLoading}
      />
    </div>
  );
}
