import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import Pencel from "@/components/svg/Pencel";
import Delete from "@/components/svg/Delete";
import { useState } from "react";
import GroupsDelete from "@/components/_groups/GroupsDelete";
import { useUpdateGroupStatusMutation } from "@/features/group/groupApi";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import GroupUpdate from "@/components/_groups/GroupUpdate";
import { useTranslation } from "react-i18next";

interface GroupInfoHeaderProps {
  groupData: {
    id: number;
    name: string;
    status: "ACTIVE" | "FREEZ";
    course: {
      name: string;
      price: number;
      days: number[];
      duration: string;
      startDate: string;
      endDate: string;
      startTime: string;
    };
    teachers: { id: number; fullname: string; phone: string; photo: string }[];
    students: { id: number; fullname: string; phone: string; photo: string }[];
  };
}

export default function TeacherGroupInfoHeader({ groupData }: GroupInfoHeaderProps) {
  const { t } = useTranslation();
  const { id, name, status } = groupData;
  const [EditOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [updateGroupStatus, { isLoading }] = useUpdateGroupStatusMutation();
  const { role } = useAuth();

  // Guruh holatini o'zgartirish
  const handleStatusChange = async () => {
    const newStatus = status === "ACTIVE" ? "FREEZ" : "ACTIVE";
    try {
      const res = await updateGroupStatus({ id, status: newStatus }).unwrap();
      toast.success(res.message || t("CenterTeacher_Dashboard_Guruh holati yangilandi!"));
    } catch (error: any) {
      toast.error(error?.data?.message || t("CenterTeacher_Dashboard_Xatolik yuz berdi"));
    }
  };

  return (
    <div className="mt-5">
      <div className="flex items-center justify-between">
        {/* Chap taraf — Guruh ma'lumotlari */}
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-[26px] font-semibold text-gray-900">{name}</h1>
            <p className="text-sm text-gray-500">
            </p>
          </div>
        </div>
      </div>

      {/* Modallar */}
      <GroupUpdate
        groupId={groupData.id}
        open={EditOpen}
        onClose={() => setEditOpen(false)}
      />
      <GroupsDelete
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        groupId={groupData.id}
        groupName={groupData.name}
      />
    </div>
  );
}
