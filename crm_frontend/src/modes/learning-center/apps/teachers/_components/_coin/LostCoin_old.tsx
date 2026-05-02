import { Spinner } from "@/components/ui/spinner";
import { useEffect, useRef } from "react";
import { formatDate, formatTime } from "@/lib/helpers/ui";
import { eduCoin } from "@/assets";
import { useAuth } from "@/contexts/AuthContext";
import { useGetStudentCoinsQuery } from "@/features/student/studentApi";
import { useGetTeacherCoinsQuery } from "@/features/teacher/teacherApi";

interface CoinProps {
  type: "TEACHER" | "STUDENT";
  userId: number;
  refreshTrigger: number;
}

export default function LostCoin({
  type,
  userId,
  refreshTrigger,
}: CoinProps) {
  const { branchId } = useAuth();
  const initialLoad = useRef(true);

  // Student uchun query
  const {
    data: studentData,
    isLoading: studentLoading,
    isError: studentError,
    refetch: studentRefetch,
  } = useGetStudentCoinsQuery(
    {
      id: userId,
      branchId: Number(branchId),
      type: "SPENT",
    },
    {
      skip: type !== "STUDENT" || !userId || !branchId,
    }
  );

  // Teacher uchun query
  const {
    data: teacherData,
    isLoading: teacherLoading,
    isError: teacherError,
    refetch: teacherRefetch,
  } = useGetTeacherCoinsQuery(
    {
      id: userId,
      branchId: Number(branchId),
      type: "SPENT",
    },
    {
      skip: type !== "TEACHER" || !userId || !branchId,
    }
  );

  // Refresh trigger'ga javob berish
  useEffect(() => {
    if (refreshTrigger > 0 && !initialLoad.current) {
      if (type === "STUDENT") {
        studentRefetch();
      } else if (type === "TEACHER") {
        teacherRefetch();
      }
    }
    initialLoad.current = false;
  }, [refreshTrigger, studentRefetch, teacherRefetch, type]);

  // Ma'lumotlarni tanlash
  const data = type === "STUDENT" ? studentData : teacherData;
  const isLoading = type === "STUDENT" ? studentLoading : teacherLoading;
  const isError = type === "STUDENT" ? studentError : teacherError;

  // Loading state
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Spinner />
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="text-center py-8 text-red-500">
        Ma'lumotlarni yuklashda xatolik yuz berdi
      </div>
    );
  }

  // Ma'lumotlar yo'q
  if (!data?.data || data.data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Ayrilgan coinlar mavjud emas
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 font-medium text-gray-700">Sabab</th>
            <th className="text-left py-3 px-4 font-medium text-gray-700">Coin miqdori</th>
            <th className="text-left py-3 px-4 font-medium text-gray-700">
              {type === "STUDENT" ? "Sotib olingan" : "Beruvchi"}
            </th>
            <th className="text-left py-3 px-4 font-medium text-gray-700">Sana</th>
          </tr>
        </thead>
        <tbody>
          {data.data.map((coin: any) => (
            <tr key={coin.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-3 px-4">
                <div className="text-sm text-gray-900">
                  {type === "STUDENT" 
                    ? coin.gift?.name || "Sovg'a nomi ko'rsatilmagan"
                    : coin.coinCategory?.reason_uz || "Sabab ko'rsatilmagan"
                  }
                </div>
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <img src={eduCoin} alt="coin" className="w-5 h-5" />
                  <span className="text-red-600 font-medium">
                    -{Math.abs(coin.count || coin.price)}
                  </span>
                </div>
              </td>
              <td className="py-3 px-4">
                <div className="text-sm text-gray-900">
                  {type === "STUDENT" 
                    ? coin.gift?.name || "Sovg'a"
                    : coin.giverUser?.name || coin.giverTeacher?.fullname || "Noma'lum"
                  }
                </div>
              </td>
              <td className="py-3 px-4">
                <div className="text-sm text-gray-500">
                  {formatDate(coin.createdAt)} {formatTime(coin.createdAt)}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
