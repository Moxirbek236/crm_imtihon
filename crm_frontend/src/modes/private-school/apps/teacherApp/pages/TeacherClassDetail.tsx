import { useParams, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useCounterStore } from "@/zustandStore/store";
import Loader from "@/components/customUI/Loader";
import {
  useGetClassByIdQuery,
  useGetOneClassInfoQuery,
} from "@/features/classes/classApi";
import { useAuth } from "@/contexts/AuthContext";
import ClassInfoHeaderTeacher from "../_components/teacher-class/ClassInfoHeaderTeacher";
import ClassInfoCardTeacher from "../_components/teacher-class/ClassInfoCardTeacher";
import ClassInfoRightCard from "../../_components/classes/ClassInfoRightCard";

export default function TeacherClassDetail() {
  const { classId } = useParams();
  const { branchId } = useAuth();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();
  const classNumber = searchParams.get("classNumber");
  const classLatter = searchParams.get("classLetter");

  // Correct API call: pass both classId and branchId if required
  const {
    data,
    isLoading: classLoading,
    isError,
    error,
    refetch,
  } = useGetOneClassInfoQuery(Number(classId), { skip: !classId });
  const { data: classDataOne, refetch: rightCardRefetch } =
    useGetClassByIdQuery(Number(classId), { skip: !classId });
  const classData = data?.data || {};

  const { count, increment } = useCounterStore();

  useEffect(() => {
    refetch();
  }, [classId, branchId, count, refetch]);

  const classOptions = {
    id: classId,
    classNumber,
    classLatter,
    description: classData?.description || classDataOne?.description || "",
  };

  if (classLoading)
    return (
      <>
        <Loader />
      </>
    );

  if (isError)
    return (
      <div className="flex flex-col justify-center items-center h-screen text-center text-red-600">
        <h2 className="text-lg font-semibold">{t("BizSchoolTeacher_Dashboard_Xatolik yuz berdi")}</h2>
        <p className="text-sm text-gray-500 mt-1">
          {(error as any)?.data?.message ||
            t("BizSchoolTeacher_Dashboard_Ma'lumot topilmadi")}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition">
          {t("BizSchoolTeacher_Dashboard_Qayta urinish")}
        </button>
      </div>
    );

  // Pass the correct classData object to ClassInfoRightCard
  return (
    <div className="md:px-6 px-3">
      <ClassInfoHeaderTeacher classData={classOptions} />
      <div className="grid grid-cols-1 md:grid-cols-7 space-y-3 gap-5 max-[750px]:gap-0 w-full">
        {/* RIGHT CARD — MOBILEDA 1-chi, DESKTOPDA 2-chi */}
        <div className="order-1 md:order-2 md:col-span-5 max-[750px]:w-full">
          <ClassInfoRightCard classData={classDataOne || {}} />
        </div>
        {/* LEFT CARD — MOBILEDA 2-chi, DESKTOPDA 1-chi */}
        <div className="order-2 md:order-1 col-span-2 max-[750px]:w-full">
          <ClassInfoCardTeacher />
        </div>
      </div>
    </div>
  );
}
