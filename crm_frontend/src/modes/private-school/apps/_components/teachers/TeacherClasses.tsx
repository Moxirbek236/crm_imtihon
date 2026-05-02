import { useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Users } from "lucide-react";
import { useGetClassSingleQuery } from "@/features/teacher/teacherApi";
import { BASE_URL_FILE } from "@/lib/constants";
import Loader from "@/components/customUI/Loader";
import EmptyData from "@/components/ui/EmptyData";
import { formatDate } from "@/lib/helpers/ui";
import { eduCoin } from "@/assets";

// Students Table Component
const StudentsTable = ({ students }) => {
  if (!students || students.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p className="text-sm">Bu sinfda hozircha o&apos;quvchilar yo&apos;q</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Ism
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Telefon
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                To&apos;lov
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Coin
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tug&apos;ilgan sana
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Yaratilgan sana
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {students.map((student) => (
              <tr
                key={student.id}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={
                          student.photo
                            ? `${BASE_URL_FILE}/${student.photo}`
                            : undefined
                        }
                        alt={student.fullname}
                      />
                      <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-sm">
                        {student.fullname?.charAt(0)?.toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium text-gray-900">
                      {student.fullname}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {student.phone ? `+${student.phone}` : "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {student.email || "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {student.payments || 0}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5">
                    <img src={eduCoin} alt="coin" className="w-4 h-4" />
                    <span className="text-sm font-semibold text-gray-600">
                      {student.totalCoins || 0}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {student.birthdate ? formatDate(student.birthdate) : "-"}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {student.createdAt ? formatDate(student.createdAt) : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden space-y-3">
        {students.map((student) => (
          <div
            key={student.id}
            className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
          >
            {/* Student Header */}
            <div className="flex items-center gap-3 mb-3 pb-3 border-b border-gray-100">
              <Avatar className="h-12 w-12">
                <AvatarImage
                  src={
                    student.photo
                      ? `${BASE_URL_FILE}/${student.photo}`
                      : undefined
                  }
                  alt={student.fullname}
                />
                <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white">
                  {student.fullname?.charAt(0)?.toUpperCase() || "?"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="font-semibold text-gray-900">
                  {student.fullname}
                </div>
                <div className="text-sm text-gray-500">
                  {student.phone ? `+${student.phone}` : "-"}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <img src={eduCoin} alt="coin" className="w-4 h-4" />
                <span className="text-sm font-semibold text-gray-600">
                  {student.totalCoins || 0}
                </span>
              </div>
            </div>

            {/* Student Details */}
            <div className="space-y-2 text-sm">
              {student.email && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Email:</span>
                  <span className="text-gray-900">{student.email}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">To&apos;lov:</span>
                <span className="text-gray-900">{student.payments || 0}</span>
              </div>
              {student.birthdate && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Tug&apos;ilgan sana:</span>
                  <span className="text-gray-900">
                    {formatDate(student.birthdate)}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

// Class Details Content - Fetches data when accordion opens
const ClassDetailsContent = ({ branchId, classId }) => {
  const {
    data: classData,
    isLoading,
    isError,
  } = useGetClassSingleQuery({
    branchId,
    classId,
  });

  // Handle both array response (direct or in data) and object response
  const responseData = Array.isArray(classData)
    ? classData[0]
    : Array.isArray(classData?.data)
      ? classData?.data[0]
      : classData?.data;

  const students = responseData?.students || [];

  if (isLoading) {
    return (
      <div className="py-8">
        <Loader />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-8 text-red-500">
        <p>Ma&apos;lumotlarni yuklashda xatolik yuz berdi</p>
      </div>
    );
  }

  return <StudentsTable students={students} />;
};

// Main Component
const TeacherClasses = ({ classes, branchId }) => {
  // Group classes by name (remove duplicates based on subject)
  const groupedClasses = useMemo(() => {
    if (!classes || classes.length === 0) return [];

    const classMap = new Map();

    classes.forEach((cls) => {
      const className = cls.name;
      if (!classMap.has(className)) {
        classMap.set(className, {
          id: cls.id,
          name: cls.name,
          studentsCount: cls.studentsCount || 0,
          room: cls.room,
        });
      }
    });

    return Array.from(classMap.values());
  }, [classes]);

  if (groupedClasses.length === 0) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <EmptyData />
      </div>
    );
  }

  return (
    <div className="space-y-3 mt-4">
      <Accordion type="single" collapsible className="w-full space-y-3">
        {groupedClasses.map((cls) => (
          <AccordionItem
            key={cls.id}
            value={cls.id.toString()}
            className="border rounded-lg bg-white shadow-sm overflow-hidden"
          >
            <AccordionTrigger className="hover:no-underline hover:bg-gray-50 transition-colors px-6 py-4">
              <div className="flex items-center justify-between w-full pr-2">
                <div className="flex items-center gap-4">
                  {/* Class Name */}
                  <span className="text-lg font-semibold text-gray-900">
                    {cls.name}
                  </span>

                  {/* Students Count Badge */}
                  <span className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full bg-gray-100 text-gray-700">
                    <Users size={16} />
                    {cls.studentsCount} ta o&apos;quvchi
                  </span>

                  {/* Room Badge */}
                  {cls.room && (
                    <span className="text-sm px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 font-medium">
                      {cls.room.name}
                    </span>
                  )}
                </div>

                <span className="text-sm text-gray-500 hidden sm:block">
                  Sinfni  ko&apos;rish
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-5 pt-3">
              <ClassDetailsContent branchId={branchId} classId={cls.id} />
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};

export default TeacherClasses;
