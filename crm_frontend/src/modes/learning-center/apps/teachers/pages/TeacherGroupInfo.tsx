import GroupsInfoCard from "@/components/_groupInfo/GroupsInfoCard";
import GroupInfoRightCard from "@/components/_groupInfo/GroupInfoRightCard";
import { useParams } from "react-router-dom";
import { useGetGroupByIdQuery } from "@/features/group/groupApi";
import { useEffect } from "react";
import { useCounterStore } from "@/zustandStore/store";
import Loader from "@/components/customUI/Loader";
import { useAuth } from "@/contexts/AuthContext";
import TeacherGroupInfoHeader from "../_components/_groups/TeacherGroupInfoHeader";
import TeacherGroupsInfoCard from "../_components/groupinfo/TeacherGroupsInfoCard";
import TeacherGroupInfoRightCard from "../_components/groupinfo/TeacherGroupInfoRightCard";
import { useTranslation } from "react-i18next";

export default function TeacherGroupInfo() {
  const { t } = useTranslation();
  const { groupId } = useParams();
  const { branchId } = useAuth();
  const { data, isLoading, isError, error, refetch } = useGetGroupByIdQuery(
    {
      id: Number(groupId),
      branchId: Number(branchId),
    },
    {
      skip: !branchId || !groupId || isNaN(Number(groupId)) || isNaN(Number(branchId)),
    }
  );
  const { count, increment } = useCounterStore();

  // useEffect(() => {
  //   refetch();
  // }, [groupId, branchId, count]);
  useEffect(() => {
    if (!groupId || !branchId) return; // guard: don't call refetch when query was skipped
    refetch();
  }, [groupId, branchId, count, refetch]);
  if (isLoading)
    return (
      <>
        <Loader />
      </>
    );

  if (isError)
    return (
      <div className="flex flex-col justify-center items-center h-screen text-center text-red-600">
        <h2 className="text-lg font-semibold">{t("CenterTeacher_Dashboard_Xatolik yuz berdi")}</h2>
        <p className="text-sm text-gray-500 mt-1">
          {(error as any)?.data?.message ||
            t("CenterTeacher_Dashboard_Guruh ma’lumotlarini yuklab bo‘lmadi.")}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition">
          {t("CenterTeacher_Dashboard_Qayta urinish")}
        </button>
      </div>
    );

  return (
    <div className="md:px-6 px-3">
      <TeacherGroupInfoHeader groupData={data} />
      <div className="grid grid-cols-1 md:grid-cols-7 md:gap-5 gap-3">
        <div className="md:col-span-2 order-2 md:order-1">
          <TeacherGroupsInfoCard groupData={data} refetch={refetch} />
        </div>
        <div className="md:col-span-5 order-1 md:order-2">
          <TeacherGroupInfoRightCard students={data?.students || []} />
        </div>
      </div>
    </div>
  );
}
