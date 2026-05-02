import GroupsInfoCard from "@/components/_groupInfo/GroupsInfoCard";
import GroupsInfoHeader from "@/components/_groupInfo/GroupsInfoHeader";
import GroupInfoRightCard from "@/components/_groupInfo/GroupInfoRightCard";
import { useParams } from "react-router-dom";
import { useGetGroupByIdQuery } from "@/features/group/groupApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useEffect } from "react";
import { useCounterStore } from "@/zustandStore/store";
import Loader from "@/components/customUI/Loader";
import { useAuth } from "@/contexts/AuthContext";
import { deniedRoles } from "@/lib/constants";

export default function GroupInfo() {
  const { role } = useAuth();
  const { groupId } = useParams();
  const { branchId } = useAuth();
  const { data, isLoading, isError, error, refetch } = useGetGroupByIdQuery({
    id: Number(groupId),
    branchId: Number(branchId),
  });

  // true = yashirish kerak
  const isDenied = role ? deniedRoles.includes(role) : false;

  const { count, increment } = useCounterStore();

  useEffect(() => {
    refetch();
  }, [groupId, branchId, count]);

  if (isLoading)
    return (
      <>
        <Loader />
      </>
    );

  if (isError)
    return (
      <div className="flex flex-col justify-center items-center h-screen text-center text-red-600">
        <h2 className="text-lg font-semibold">Xatolik yuz berdi</h2>
        <p className="text-sm text-gray-500 mt-1">
          {(error as any)?.data?.message ||
            "Guruh ma’lumotlarini yuklab bo‘lmadi."}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition">
          Qayta urinish
        </button>
      </div>
    );

  return (
    <div className="md:px-6 px-3">
      <GroupsInfoHeader groupData={data} />
      <div className="grid grid-cols-1 md:grid-cols-7 gap-5">
        <GroupsInfoCard groupData={data} refetch={refetch} branchId={Number(branchId)} />
        <GroupInfoRightCard groupData={data} students={data?.students || []} />
      </div>
    </div>
  );
}
