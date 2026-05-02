import TeacherView from "@/components/_teachers/TeacherView";
import { useGetTeacherByIdQuery } from "@/features/teacher/teacherApi";
import { Link, useParams } from "react-router-dom";
import { chevronr, eduCoin, homepng } from "@/assets";
import { BASE_URL_FILE } from "@/lib/constants";
import CalendarSvg from "@/components/svg/CalendarSvg";
import PhoneSvg from "@/components/svg/PhoneSvg";
import TeacherDeleteProfile from "@/components/_teachers/TeacherDeleteProfile";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { formatDate } from "@/lib/helpers/ui";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import TeacherUpdate from "@/components/_teachers/TeacherUpdateProfile";
import Loader from "@/components/customUI/Loader";
import EmptyData from "@/components/ui/EmptyData";
import { useAuth } from "@/contexts/AuthContext";
import TeacherProfileLeftContentInfo from "@/components/_teachers/TeacherProfileLeftContentInfo";

export default function TeachersProfile() {
  const { teacherId } = useParams();
  const { branchId } = useAuth();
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
    <div className="px-5">
      <div className="w-full mt-[20px] mb-0 rounded-2xl relative z-20">
        {/* Banner */}
        <div className="relative w-full h-48 bg-cover bg-center bg-image rounded-t-2xl">
          {/* Edit / Delete — banner o'ng yuqori burchagi */}
          <div className="absolute top-3 right-3 flex items-center gap-2 z-20">
            <TeacherUpdate teacher={teacher} />
            <TeacherDeleteProfile teacherId={teacher.id} />
          </div>
        </div>

        {/* Avatar + Breadcrumb */}
        <div className="relative flex items-center pt-2 pb-2 pl-2 md:pl-[14%] gap-3 md:gap-4">
          {/* Avatar — banner pastiga yarim chiqib turadi */}
          <div className="shrink-0 -mt-16 md:-mt-20 z-10">
            <Avatar className="w-[90px] h-[90px] md:w-[140px] md:h-[140px] border-4 border-white shadow-lg">
              <AvatarImage
                src={
                  teacher.photo
                    ? `${BASE_URL_FILE}/${teacher.photo}`
                    : `${eduCoin}`
                }
                alt={teacher.fullname}
                className="object-cover"
              />
              <AvatarFallback>
                {teacher.fullname?.charAt(0).toUpperCase() ?? "?"}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Breadcrumb Info */}
          <div className="flex flex-row flex-nowrap items-center text-sm text-gray-500 overflow-hidden flex-1">
            <span className="flex items-center gap-[4px] md:gap-[8px] flex-shrink-0">
              <Link to="/" className="text-lg">
                <img src={homepng} alt="" className="w-5 h-5 flex-shrink-0" />
              </Link>
              <span className="mx-1 md:mx-2 flex-shrink-0">
                <img src={chevronr} alt="" />
              </span>
              <Link
                to="/teachers"
                className="hover:underline hover:text-gray-800 transition-colors flex-shrink-0">
                Teachers
              </Link>
            </span>
            <span className="mx-1 md:mx-2 flex-shrink-0">
              <img src={chevronr} alt="" />
            </span>
            <div className="flex justify-start items-center px-2 py-1 rounded-md bg-[#F9FAFB] text-gray-700 font-medium whitespace-nowrap overflow-hidden text-ellipsis min-w-0">
              {teacher.fullname}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 md:gap-6 mb-10 mt-8">
        {/* Sidebar Card */}
        <div className="col-span-1 lg:col-span-2 h-fit">
          <TeacherProfileLeftContentInfo />
        </div>

        {/* Main Content */}
        <div className="col-span-1 lg:col-span-5">
          <TeacherView groups={teacher.groups} />
        </div>
      </div>
    </div>
  );
}
