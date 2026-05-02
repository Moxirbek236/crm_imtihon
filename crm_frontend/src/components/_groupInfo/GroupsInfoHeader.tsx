import { Switch } from "@/components/ui/switch";
import { Button } from "../ui/button";
import Pencel from "../svg/Pencel";
import Delete from "../svg/Delete";
import StudentCreateGroup from "./StudentCreateGroup";
import TeacherCreateGroup from "./TeacherCreateGroup";
import { useState } from "react";
import GroupUpdateInfo from "./GroupUpdateInfo";
import GroupsDelete from "../_groups/GroupsDelete";
import { useUpdateGroupStatusMutation } from "@/features/group/groupApi";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import GroupUpdate from "../_groups/GroupUpdate";
import { deniedRoles } from "@/lib/constants";

interface GroupInfoHeaderProps {
  groupData: {
    id?: number;
    name?: string;
    status?: "ACTIVE" | "FREEZ";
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

export default function GroupInfoHeader({ groupData }: GroupInfoHeaderProps) {
  const { id, name, status } = groupData;
  const [EditOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [updateGroupStatus, { isLoading }] = useUpdateGroupStatusMutation();
  const { role } = useAuth();

  // ❌ Qaysi rollarga Create / Export / Archive tugmalari KO'RINMASIN

  // true = yashirish kerak
  const isDenied = role ? deniedRoles.includes(role) : false;

  // Guruh holatini o'zgartirish
  const handleStatusChange = async () => {
    if (!id) return;
    const newStatus = status === "ACTIVE" ? "FREEZ" : "ACTIVE";
    try {
      const res = await updateGroupStatus({ id, status: newStatus }).unwrap();
      toast.success(res.message || "Guruh holati yangilandi!");
    } catch (error: any) {
      toast.error(error?.data?.message || "Xatolik yuz berdi");
    }
  };

  return (
    <div className="mt-5 mb-6">
      <div className="flex items-center justify-between">
        {/* Chap taraf — Guruh ma'lumotlari */}
        <div className="flex items-center gap-4">
          {!isDenied && (
            <Switch
              id="group-toggle"
              className="scale-100"
              checked={status === "ACTIVE"}
              onCheckedChange={handleStatusChange}
              disabled={isLoading}
            />
          )}
          <div>
            <h1 className="text-[26px] font-semibold text-gray-900">{name}</h1>
            <p className="text-sm text-gray-500"></p>
          </div>
        </div>

        {/* O'ng taraf — tugmalar */}
        {!isDenied && (
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setEditOpen(true)}
              className="flex items-center text-[14px] gap-[6px] duration-300 bg-transparent text-black hover:bg-gray-100 rounded-lg px-4 py-2"
              title="Tahrirlash">
              <Pencel color="black" />
              Tahrirlash
            </Button>

            <TeacherCreateGroup />
            <StudentCreateGroup />

            <Button
              onClick={() => setDeleteOpen(true)}
              className="flex items-center text-[13px] gap-[6px] duration-300 bg-[#D92D20] text-white hover:bg-[#b71c1c] rounded-lg px-[16px] py-[10px]"
              title="O'chirish">
              <Delete color="white" />
            </Button>
          </div>
        )}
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
