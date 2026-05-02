import React, { useState, useMemo } from "react";
import {
  Pencil,
  Eye,
  MoreVertical,
  Sun,
  Snowflake,
  Trash2,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { useGetClassByIdQuery } from "@/features/classes/classApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { RiUserUnfollowLine } from "react-icons/ri";
import { HiOutlineUserRemove } from "react-icons/hi";
import { BsFillPauseFill } from "react-icons/bs";
import { PiHandCoinsDuotone } from "react-icons/pi";
import { FaSnowflake, FaFire } from "react-icons/fa";
import Setting from "@/components/svg/Setting";
import TeacherUpdateSchl from "../teachers/TeacherUpdateSchl";
import StudentUpdateSchl from "../students/UpdateStudentSchl";
import StudentLeave from "@/components/_students/StudentLeave";
import StudentReturn from "@/components/_students/StudentReturn";
import StudentFreezeModal from "@/components/_students/StudentFreezModal";
import StudentUnfreezeModal from "@/components/_students/StudentUnfreezeModal";
import StudentDeleteSchool from "@/components/_students/StudentDeleteSchool";
import { useCounterStore } from "@/zustandStore/store";

// Define the StudentType enum
enum StudentType {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  DELETE = "DELETE",
  FREEZ = "FREEZ",
  EXITE = "EXITE",
  CHANGE = "CHANGE",
  ADD = "ADD",
}

export default function ClassInfoCard() {
  const { branchId } = useAuth();
  const { increment } = useCounterStore();
  const { classId } = useParams();
  const [openTeacherUpdate, setOpenTeacherUpdate] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);
  const [openStudentUpdate, setOpenStudentUpdate] = useState<boolean>(false);
  const [openStudentDelete, setOpenStudentDelete] = useState<boolean>(false);
  const [openLeaveStudent, setOpenLeaveStudent] = useState<boolean>(false);
  const [returnStudent, setReturnedStudent] = useState<boolean>(false);
  const [openFreezeStudent, setOpenFreezeStudent] = useState<boolean>(false);
  const [openUnfreezeStudent, setOpenUnfreezeStudent] =
    useState<boolean>(false);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(
    null
  );

  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  const navigate = useNavigate();

  const {
    data: classResponse,
    isLoading,
    isError,
    refetch,
  } = useGetClassByIdQuery(Number(classId));

  if (isLoading) {
    return (
      <Card className="rounded-[12px] p-6 flex items-center justify-center">
        <p className="text-gray-500">Yuklanmoqda...</p>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="rounded-[12px] p-6 flex items-center justify-center">
        <p className="text-red-500">Ma'lumot yuklashda xatolik yuz berdi</p>
      </Card>
    );
  }

  // ==== Normalize data ====
  // Note: useGetClassByIdQuery already uses transformResponse to return res.data
  const classData = Array.isArray(classResponse)
    ? classResponse[0]
    : classResponse;

  const classTeacher = classData?.classTeacher || null;

  // 📌 IMPORTANT: Normalize subjects - handle both classSubjects and teachers arrays
  let classSubjects: any[] = [];

  if (classData?.classSubjects) {
    classSubjects = classData.classSubjects.map((item: any) => ({
      teacher: {
        id: item.teacher?.id || item.teacherId,
        fullname: item.teacher?.fullname || item.teacherName,
        photo: item.teacher?.photo || item.teacherPhoto,
        phone: item.teacher?.phone,
      },
      subject: {
        id: item.subject?.id || item.subjectId,
        name: item.subject?.name || item.subjectName,
      },
    }));
  } else if (classData?.teachers) {
    classSubjects = classData.teachers.map((item: any) => ({
      teacher: {
        id: item.teacherId,
        fullname: item.teacherName,
        photo: item.teacherPhoto,
      },
      subject: {
        id: item.subjectId,
        name: item.subjectName,
      },
    }));
  }

  const rawStudents = classData?.classStudents || classData?.students || [];

  // Effective status helper (school uchun)
  const getEffective = (st: any): StudentType => {
    const statusStr = String(st.classStatus || st.status || st.studentStatus || "").toUpperCase();
    if (statusStr === "DELETE" || statusStr === "O'CHIRILGAN") return StudentType.DELETE;
    if (statusStr === "INACTIVE" || statusStr === "EXITE" || statusStr === "CHIQUVCHI" || statusStr === "NOFAOL") return StudentType.INACTIVE;
    if (statusStr === "FREEZ" || statusStr === "FREEZE" || statusStr === "FROZEN" || statusStr === "MUZLATILGAN") return StudentType.FREEZ;
    if (statusStr === "CHANGE") return StudentType.CHANGE;
    if (statusStr === "ADD") return StudentType.ADD;
    return StudentType.ACTIVE;
  };

  const statusOrder: Record<string, number> = {
    [StudentType.ACTIVE]: 0,
    [StudentType.FREEZ]: 1,
    [StudentType.INACTIVE]: 2,
    [StudentType.DELETE]: 3,
    [StudentType.EXITE]: 4,
    [StudentType.CHANGE]: 5,
    [StudentType.ADD]: 6,
  };

  // Sort students by status priority, then alphabetically
  const students = [...rawStudents]
    .filter((st) => !(st.status?.toUpperCase() === "INACTIVE" && st.studentStatus?.toUpperCase() === "INACTIVE"))
    .sort((a, b) => {
      const weightA = statusOrder[getEffective(a)] ?? 99;
      const weightB = statusOrder[getEffective(b)] ?? 99;
      if (weightA !== weightB) {
        return weightA - weightB;
      }
      return (a.fullname || "").localeCompare(b.fullname || "");
    });

  const hasClassTeacher = !!classTeacher?.fullname;
  const hasSubjects = classSubjects.length > 0;
  const hasStudents = students.length > 0;

  // 3 guruhga ajratish
  const activeStudents = students.filter((st) => {
    const e = getEffective(st);
    return e === StudentType.ACTIVE;
  });
  const inactiveStudents = students.filter((st) => getEffective(st) === StudentType.INACTIVE);
  const deletedStudents = students.filter((st) => getEffective(st) === StudentType.DELETE);

  // Bitta talaba render qiluvchi helper
  const renderStudent = (st: any, index: number) => {
    const isDeleted = getEffective(st) === StudentType.DELETE;
    return (
      <div
        key={st.id || st.studentId}
        className="flex items-center justify-between mt-2">
        <div
          className={`flex items-center gap-2 max-w-[60%] ${!isDeleted ? 'cursor-pointer group' : ''}`}
          onClick={() => !isDeleted && navigate(`/students/${st.id || st.studentId}`)}
        >
          <span className="text-[11px] text-gray-400 w-4 flex-shrink-0 sm:text-center text-left">{index + 1}</span>
          <Avatar className="w-8 h-8 flex-shrink-0">
            <AvatarImage src={st.photo ? `${BASE_URL_FILE}/${st.photo}` : undefined} />
            <AvatarFallback className="bg-blue-100 text-blue-700 text-xs">
              {st.fullname ? st.fullname.charAt(0).toUpperCase() : "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className={`text-[13px] font-medium truncate ${isDeleted ? 'text-gray-400' : 'text-[#344054] group-hover:text-teal-600 '}`}>
              {st.fullname || `Talaba #${st.id || st.studentId}`}
            </span>
            {st.phone && (
              <span className="text-[11px] text-[#667085] truncate">+{st.phone}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-[6px] flex-shrink-0">
          <span
            className={`flex items-center px-1.5 py-[2px] rounded border text-[10px] sm:text-[11px] font-medium ${getStatusColor(
              getEffective(st)
            )}`}>
            {getStatusLabel(getEffective(st))}
          </span>
          <DropdownMenu>
            {getEffective(st) !== StudentType.DELETE && (
              <DropdownMenuTrigger asChild>
                <button className="p-1.5 hover:bg-gray-100 rounded-lg">
                  <MoreVertical className="w-4 h-4 text-[#667085]" />
                </button>
              </DropdownMenuTrigger>
            )}
            <DropdownMenuContent align="end" className="w-[220px]">
              <DropdownMenuItem
                onClick={() => navigate(`/students/${st.id || st.studentId}`)}
                className="cursor-pointer">
                <Eye className="mr-2 h-4 w-4" />
                Talabani ko'rish
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => { setOpenStudentUpdate(true); setSelectedStudent(st); }}
                className="cursor-pointer">
                <Pencil className="mr-2 h-4 w-4" />
                Tahrirlash
              </DropdownMenuItem>

              {st.status === StudentType.EXITE || st.status === StudentType.INACTIVE ? (
                <DropdownMenuItem
                  onClick={() => { setSelectedStudentId(st.id || st.studentId); setSelectedStudent(st); setReturnedStudent(true); }}
                  className="cursor-pointer text-green-600 hover:text-green-700 hover:bg-green-50">
                  <RiUserUnfollowLine className="mr-2 h-4 w-4 text-green-500 rotate-180" />
                  Sinfga qaytarish
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={() => { setSelectedStudentId(st.id || st.studentId); setSelectedStudent(st); setOpenLeaveStudent(true); }}
                  className="cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50">
                  <RiUserUnfollowLine className="mr-2 h-4 w-4 text-red-500" />
                  Sinfdan chiqarish
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() => { setSelectedStudentId(st.id); setSelectedStudent(st); setOpenStudentDelete(true); }}
                className="cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50">
                <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                O'chirish
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    );
  };


  if (!hasClassTeacher && !hasSubjects && !hasStudents) {
    return (
      <Card className="rounded-[12px] col-span-2 p-6 flex items-center justify-center">
        <p className="text-gray-500">Ma'lumot mavjud emas</p>
      </Card>
    );
  }

  // Status ranglarini aniqlovchi funksiya
  const getStatusColor = (status?: StudentType) => {
    switch (status) {
      case StudentType.ACTIVE:
        return "border-green-500 text-green-600 bg-green-50";
      case StudentType.FREEZ:
        return "border-blue-500 text-blue-600 bg-blue-50";
      case StudentType.INACTIVE:
        return "border-yellow-500 text-yellow-600 bg-yellow-50";
      case StudentType.DELETE:
        return "border-red-500 text-red-600 bg-red-50";
      case StudentType.EXITE:
        return "border-yellow-500 text-yellow-600 bg-yellow-50";
      case StudentType.CHANGE:
        return "border-orange-500 text-orange-600 bg-orange-50";
      case StudentType.ADD:
        return "border-teal-500 text-teal-600 bg-teal-50";
      default:
        return "border-gray-300 text-gray-500 bg-gray-50";
    }
  };


  const getStatusLabel = (status?: StudentType) => {
    switch (status) {
      case StudentType.ACTIVE:
        return "Faol";
      case StudentType.FREEZ:
        return "Muzlatilgan";
      case StudentType.INACTIVE:
        return "Nofaol";
      case StudentType.DELETE:
        return "O'chirilgan";
      case StudentType.EXITE:
        return "Nofaol";
      case StudentType.CHANGE:
        return "Guruh almashgan";
      case StudentType.ADD:
        return "Yangi qo'shilgan";
      default:
        return "Noma'lum";
    }
  };

  return (
    <>
      <StudentUpdateSchl
        studentId={selectedStudent?.id}
        open={openStudentUpdate}
        setOpen={setOpenStudentUpdate}
      // onSuccess={refetch}
      />
      <TeacherUpdateSchl
        teacherId={selectedTeacher?.id}
        open={openTeacherUpdate}
        setOpen={setOpenTeacherUpdate}
      // onSuccess={refetch}
      />

      {/* Student Modals */}
      <StudentLeave
        studentId={selectedStudentId || 0}
        groupId={Number(classId)}
        classId={Number(classId)}
        studentName={selectedStudent?.fullname || ""}
        open={openLeaveStudent}
        setOpen={setOpenLeaveStudent}
        onSuccess={() => {
          refetch();
          increment();
        }}
      />
      <StudentReturn
        studentId={selectedStudentId || 0}
        groupId={Number(classId)}
        classId={Number(classId)}
        studentName={selectedStudent?.fullname || ""}
        open={returnStudent}
        setOpen={setReturnedStudent}
        onSuccess={() => {
          refetch();
          increment();
        }}
      />
      <StudentFreezeModal
        studentId={selectedStudentId || 0}
        studentName={selectedStudent?.fullname || ""}
        classId={Number(classId)}
        open={openFreezeStudent}
        setOpen={setOpenFreezeStudent}
        onSuccess={() => {
          refetch();
          increment();
        }}
      />
      <StudentUnfreezeModal
        studentId={selectedStudentId || 0}
        groupId={Number(classId)}
        classId={Number(classId)}
        studentName={selectedStudent?.fullname || ""}
        open={openUnfreezeStudent}
        setOpen={setOpenUnfreezeStudent}
        onSuccess={() => {
          refetch();
          increment();
        }}
      />
      <StudentDeleteSchool
        studentId={selectedStudentId || 0}
        studentName={selectedStudent?.fullname || ""}
        open={openStudentDelete}
        setOpen={setOpenStudentDelete}
        onSuccess={() => {
          refetch();
          increment();
        }}
      />

      <Card className="rounded-[12px] col-span-2 p-6 flex flex-col gap-6 bg-white">
        {hasClassTeacher && (
          <>
            <div>
              <h3 className="text-[14px] font-semibold text-[#101828] mb-4">
                Sinf rahbari
              </h3>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 max-w-[70%]">
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarImage
                      src={
                        classTeacher.photo
                          ? `${BASE_URL_FILE}/${classTeacher.photo}`
                          : undefined
                      }
                    />
                    <AvatarFallback className="bg-purple-100 text-purple-700 text-xs">
                      {classTeacher.fullname.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex flex-col min-w-0">
                    <span className="text-[13px] font-medium text-[#344054] truncate">
                      {classTeacher.fullname}
                    </span>
                    {classTeacher.phone && (
                      <span className="text-[11px] text-[#667085] truncate">
                        +{classTeacher.phone}
                      </span>
                    )}
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button>
                      <Setting />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-[200px]">
                    <DropdownMenuItem
                      onClick={() => navigate(`/teachers/${classTeacher.id}`)}
                      className="cursor-pointer">
                      <Eye className="mr-2 h-4 w-4" />
                      O'qituvchini ko'rish
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setOpenTeacherUpdate(true);
                        setSelectedTeacher(classTeacher);
                      }}
                      className="cursor-pointer">
                      <Pencil className="mr-2 h-4 w-4" />
                      Tahrirlash
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {(hasSubjects || hasStudents) && (
              <div className="w-full h-[1px] bg-[#EAECF0]"></div>
            )}
          </>
        )}

        {/* ===================== FANLAR O'QITUVCHILARI ===================== */}
        {hasSubjects && (
          <>
            <div>
              <h3 className="text-[14px] font-semibold text-[#101828] mb-4">
                Fanlar o'qituvchilari
              </h3>

              <div className="flex flex-col gap-1">
                {classSubjects.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2 max-w-[70%]">
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarImage
                          src={
                            item.teacher.photo
                              ? `${BASE_URL_FILE}/${item.teacher.photo}`
                              : undefined
                          }
                        />
                        <AvatarFallback className="bg-purple-100 text-purple-700 text-xs">
                          {item.teacher.fullname
                            ? item.teacher.fullname.charAt(0).toUpperCase()
                            : "U"}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex flex-col min-w-0">
                        <span className="text-[13px] font-medium text-[#344054] truncate">
                          {item.teacher.fullname}
                        </span>
                        <span className="text-[11px] text-[#667085] truncate">
                          {item.subject.name}
                        </span>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-2 hover:bg-gray-100 rounded-lg">
                          <MoreVertical className="w-4 h-4 text-[#667085]" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem
                          onClick={() =>
                            navigate(`/teachers/${item.teacher.id}`)
                          }>
                          <Eye className="mr-2 h-4 w-4" /> O'qituvchini ko'rish
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setOpenTeacherUpdate(true);
                            setSelectedTeacher(item.teacher);
                          }}>
                          <Pencil className="mr-2 h-4 w-4" /> Tahrirlash
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            </div>

            {hasStudents && <div className="w-full h-[1px] bg-[#EAECF0]"></div>}
          </>
        )}

        {/* ===================== TALABALAR ===================== */}
        {hasStudents && (
          <div className="flex flex-col gap-2">

            {/* 1. Faol va Muzlatilganlar — doim ochiq */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[14px] font-semibold">Talabalar</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                  {activeStudents.length}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                {activeStudents.map((st, i) => renderStudent(st, i))}
              </div>
              {activeStudents.length === 0 && (
                <p className="text-sm text-gray-500">Talabalar mavjud emas</p>
              )}
            </div>

            {/* 2. Nofaol talabalar — accordion */}
            {inactiveStudents.length > 0 && (
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="inactive" className="border-0">
                  <AccordionTrigger className="text-[14px] font-medium no-underline hover:no-underline py-2">
                    <div className="flex items-center gap-2">
                      <span>Nofaol talabalar</span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                        {inactiveStudents.length}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="w-full h-[1px] bg-[#EAECF0] mb-2" />
                    <div className="flex flex-col gap-1">
                      {inactiveStudents.map((st, i) => renderStudent(st, i))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}

            {/* 3. O'chirilgan talabalar — accordion */}
            {deletedStudents.length > 0 && (
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="deleted" className="border-0">
                  <AccordionTrigger className="text-[14px] font-medium no-underline hover:no-underline py-2">
                    <div className="flex items-center gap-2">
                      <span>O'chirilgan talabalar</span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                        {deletedStudents.length}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="w-full h-[1px] bg-[#EAECF0] mb-2" />
                    <div className="flex flex-col gap-1">
                      {deletedStudents.map((st, i) => renderStudent(st, i))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}

          </div>
        )}
      </Card>
    </>
  );
}
