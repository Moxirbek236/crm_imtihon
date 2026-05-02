import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import { chevronr, eduCoin, homepng } from "@/assets";
import { Link } from "react-router-dom";
import { BASE_URL_FILE } from "@/lib/constants";
import StudentDeleteProfile from "../_students/StudentDeleteProfile";
import StudentUpdate from "../_students/StudentUpdate";
import { useState } from "react";
import { Pencil } from "lucide-react";
import { useGetProfileQuery } from "@/features/user/userApi";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

export default function StudentProfileHeader({
  data,
  isLoading,
  error,
  studentId,
}: any) {
  const { t } = useTranslation();
  const { data: userdata } = useGetProfileQuery();
  const [open, setOpen] = useState<boolean>();
  if (isLoading) return <div>{t("Yuklanmoqda...")}</div>;
  if (error)
    return <div style={{ color: "red" }}>{t("Xatolik")}: {JSON.stringify(error)}</div>;
  const student = data?.data;
  if (!student) return <div>{t("No student found")}</div>;

  const { user } = useAuth();
  return (
    <>
      <div className="w-full mt-[20px] mb-0 rounded-2xl relative z-20">
        {/* Banner */}
        <div className="relative w-full h-48 bg-cover bg-center bg-image rounded-t-2xl">
          {/* Edit / Delete — banner o'ng yuqori burchagi */}
          {userdata?.role !== "STUDENT" && (
            <div className="absolute top-3 right-3 flex items-center gap-2 z-20">
              <button
                onClick={() => setOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white/90 backdrop-blur-sm border border-white/60 rounded-lg shadow hover:bg-white transition-colors">
                <Pencil size={14} />
                <span className="hidden sm:inline">Tahrirlash</span>
              </button>
              <StudentUpdate
                studentId={student.id}
                open={open}
                setOpen={setOpen}
                student={student}
              />
              <StudentDeleteProfile
                studentId={studentId}
                studentName={student?.fullname}
              />
            </div>
          )}
        </div>

        {/* Avatar + Breadcrumb */}
        <div className="relative flex items-center pt-2 pb-2 pl-2 md:pl-[14%] gap-3 md:gap-4">
          {/* Avatar — banner pastiga yarim chiqib turadi */}
          <div className="shrink-0 -mt-16 md:-mt-20 z-10">
            <Avatar className="w-[90px] h-[90px] md:w-[140px] md:h-[140px] border-4 border-white shadow-lg">
              <AvatarImage
                src={
                  student.photo
                    ? `${BASE_URL_FILE}/${student.photo}`
                    : `${eduCoin}`
                }
                alt={student?.fullname}
                className="object-cover"
              />
              <AvatarFallback>
                {student?.fullname?.[0]?.toUpperCase() ?? "?"}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Breadcrumb */}
          <div className="flex flex-row flex-nowrap items-center text-sm text-gray-500 overflow-hidden flex-1">
            <span className="flex items-center gap-[4px] md:gap-[8px] flex-shrink-0">
              <Link to="/" className="text-lg">
                <img src={homepng} alt="" className="w-5 h-5 flex-shrink-0" />
              </Link>
              {user?.role !== "STUDENT" && (
                <>
                  <span className="mx-1 md:mx-2 flex-shrink-0">
                    <img src={chevronr} alt="" />
                  </span>
                  <Link
                    to="/students"
                    className="hover:underline hover:text-gray-800 transition-colors flex-shrink-0">
                    {t("Talabalar")}
                  </Link>
                </>
              )}
            </span>
            <span className="mx-1 md:mx-2 flex-shrink-0">
              <img src={chevronr} alt="" />
            </span>
            <div className="flex justify-start items-center px-2 py-1 rounded-md bg-[#F9FAFB] text-gray-700 font-medium whitespace-nowrap overflow-hidden text-ellipsis min-w-0">
              {student?.fullname}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
