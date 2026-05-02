import { useParams } from "react-router-dom";
import { useEffect } from "react";
import { useCounterStore } from "@/zustandStore/store";
import Loader from "@/components/customUI/Loader";
import { useAuth } from "@/contexts/AuthContext";
import ClassInfoHeader from "../_components/classes/ClassInfoHeader";
import { useGetClassByIdQuery } from "@/features/classes/classApi";
import ClassInfoCard from "../_components/classes/ClassInfoCard";
import ClassInfoRightCard from "../_components/classes/ClassInfoRightCard";
import { deniedRoles } from "@/lib/constants";

export default function ClassDetail() {
  const { role, branchId } = useAuth();
  const { classId } = useParams();

  const {
    data: classDataOne,
    isLoading: classLoading,
    isError,
    error,
    refetch,
  } = useGetClassByIdQuery(Number(classId), { skip: !classId });

  // true = yashirish kerak
  const isDenied = role ? deniedRoles.includes(role) : false;

  const { count, increment } = useCounterStore();

  useEffect(() => {
    refetch();
  }, [classId, branchId, count]);

  if (classLoading)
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

  // classData mavjud emasligini tekshirish
  if (!classDataOne) {
    return (
      <div className="flex flex-col justify-center items-center h-screen text-center text-gray-600">
        <h2 className="text-lg font-semibold">Ma'lumot topilmadi</h2>
        <p className="text-sm text-gray-500 mt-1">
          Sinf ma'lumotlari yuklanmadi yoki mavjud emas.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">
          Qayta urinish
        </button>
      </div>
    );
  }

  return (
    <div className="md:px-6 px-3">
      <ClassInfoHeader classData={classDataOne} />
      <div className="grid grid-cols-1 md:grid-cols-7 gap-5 my-2">
        <ClassInfoCard />
        <div className="order-1 md:order-2 md:col-span-5">
          <ClassInfoRightCard classData={classDataOne} />
        </div>
      </div>
    </div>
  );
}
