import TeacherView from "@/components/_teachers/TeacherView";
import { useGetTeacherByIdQuery } from "@/features/teacher/teacherApi";
import { Link, useParams } from "react-router-dom";
import { chevronr, homepng } from "@/assets";
import { BASE_URL_FILE } from "@/lib/constants";
import CalendarSvg from "@/components/svg/CalendarSvg";
import PhoneSvg from "@/components/svg/PhoneSvg";
import TeacherDeleteProfile from "@/components/_teachers/TeacherDeleteProfile";
import { formatDate } from "@/lib/helpers/ui";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Loader from "@/components/customUI/Loader";
import EmptyData from "@/components/ui/EmptyData";
import TeacherUpdateSchl from "./TeacherUpdateSchl";
import TeacherViewSchl from "./TeacherViewSchl";
import { useAuth } from "@/contexts/AuthContext";
import { Pencil } from "lucide-react";
import { useState } from "react";

export default function TeachersProfileSchl() {
  const { teacherId } = useParams();
  const { branchId } = useAuth()
  const [openTeacherUpdate, setOpenTeacherUpdate] = useState(false);
  const [openDeleteTeacher, setOpenDeleteTeacher] = useState(false);

  const [selectedTeacher, setSelectedTeacher] = useState(null);

  // Teacher delete state
  const [deleteTeacherData, setDeleteTeacherData] = useState<{
    id: number | null;
    fullname: string | null;
  }>({ id: null, fullname: null });

  // API chaqiramiz
  const {
    data: teacher,
    isLoading,
    error,
  } = useGetTeacherByIdQuery({
    id: Number(teacherId),
    branchId: Number(branchId),
  }, {
    skip: !teacherId
  });

  if (isLoading) {
    return <Loader />;
  }

  if (error) {
    return <EmptyData />;
  }

  if (!teacher) {
    return <div className="p-5">No teacher found</div>;
  }

  return (
    <>
      <div className=" px-5">
        <div className="w-full mt-[20px] rounded-2xl overflow-hidden">
          <div className="relative w-full h-48 bg-cover bg-center bg-image"></div>
          <div className="relative flex items-start justify-between max-w-[800px] mx-auto px-8 py-6">
            {/* Teacher rasm */}
            <Avatar className="absolute -top-10 left-[-100px] w-32 h-32 border-4 border-white shadow-lg">
              <AvatarImage
                src={
                  teacher.photo
                    ? `${BASE_URL_FILE}/${teacher.photo}`
                    : ""
                }
                alt={teacher.fullname}
                className="object-cover"
              />
              <AvatarFallback>
                {teacher.fullname?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div>
              {/* Breadcrumb */}
              <div className="flex items-center text-sm text-gray-500 mb-2">
                <span className="flex items-center gap-[8px]">
                  <Link to="/" className="text-lg">
                    <img src={homepng} alt="" />
                  </Link>
                  <span className="mx-2">
                    <img src={chevronr} alt="" />
                  </span>
                  <Link to="/teachers" className="hover:underline">
                    <span>Teachers</span>
                  </Link>
                </span>
                <span className="mx-2">
                  <img src={chevronr} alt="" />
                </span>
                <div className="flex justify-center items-center max-w-[280px] px-2 py-1 rounded-md bg-[#F9FAFB] text-gray-700 font-medium">
                  {teacher.fullname}
                </div>
              </div>

              {/* Teacher ismi */}
              <h1 className="text-[#101828] text-[24px] mt-[20px] leading-[38px] font-semibold font-nunito self-stretch">
                {teacher.fullname}
              </h1>

              {/* Tug‘ilgan kun va telefon */}
              <div className="mt-3 flex items-center gap-6 text-gray-600">
                <div className="flex items-center gap-2">
                  {/* Kalendar icon */}
                  <CalendarSvg />
                  <span className="text-[#475467] text-[16px] leading-[24px] font-medium font-inter">
                    {formatDate(teacher.birthday)}
                  </span>
                </div>

                {/* Telefon raqam */}
                <div className="flex items-center gap-2">
                  <PhoneSvg />
                  <span className="text-[#475467] text-[16px] leading-[24px] font-medium font-inter">
                    {teacher.phone}
                  </span>
                </div>
              </div>
            </div>

            {/* Edit va Delete tugmalar */}
            <div className="flex items-center gap-3 mt-[50px]">
              <button
                onClick={() => {
                  setSelectedTeacher(teacher);
                  setOpenTeacherUpdate(true);
                }}
                className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
              >
                <Pencil size={18} />
              </button>              <TeacherDeleteProfile teacherId={teacher.id} />
            </div>
          </div>
        </div>

        {/* Teacher qo‘shimcha view */}
        <TeacherViewSchl groups={teacher.groups} />
      </div>
      <TeacherUpdateSchl teacherId={selectedTeacher?.id} open={openTeacherUpdate} setOpen={setOpenTeacherUpdate} />
    </>
  );
}
