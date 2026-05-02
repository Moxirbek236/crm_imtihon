import React, { useState } from "react";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { useGetClassSingleQuery } from "@/features/teacher/teacherApi";
import { useGetClassByIdQuery } from "@/features/classes/classApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { RiUserUnfollowLine } from "react-icons/ri";
import { HiOutlineUserRemove } from "react-icons/hi";
import { BsFillPauseFill } from "react-icons/bs";
import { PiHandCoinsDuotone } from "react-icons/pi";
import { FaSnowflake, FaFire } from "react-icons/fa";
import Setting from "@/components/svg/Setting";

import StudentLeave from "@/components/_students/StudentLeave";
import StudentReturn from "@/components/_students/StudentReturn";
import StudentFreezeModal from "@/components/_students/StudentFreezModal";
import StudentUnfreezeModal from "@/components/_students/StudentUnfreezeModal";
import StudentDeleteSchool from "@/components/_students/StudentDeleteSchool";
import TeacherUpdateSchl from "../../../_components/teachers/TeacherUpdateSchl";
import StudentUpdateSchl from "../../../_components/students/UpdateStudentSchl";
import { useTranslation } from "react-i18next";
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

export default function ClassInfoCardTeacher() {
  const { branchId } = useAuth();
  const { increment } = useCounterStore();
  const { classId } = useParams();
  const [openTeacherUpdate, setOpenTeacherUpdate] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [openStudentUpdate, setOpenStudentUpdate] = useState<boolean>(false);
  const [openStudentDelete, setOpenStudentDelete] = useState<boolean>(false);
  const [openLeaveStudent, setOpenLeaveStudent] = useState<boolean>(false);
  const [returnStudent, setReturnedStudent] = useState<boolean>(false);
  const [openFreezeStudent, setOpenFreezeStudent] = useState<boolean>(false);
  const { user } = useAuth();
  const [openUnfreezeStudent, setOpenUnfreezeStudent] =
    useState<boolean>(false);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(
    null,
  );

  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  const navigate = useNavigate();

  const {
    data: classResponse,
    isLoading,
    isError,
    refetch,
  } = useGetClassByIdQuery(Number(classId), {
    skip: !classId,
  });



  const { t } = useTranslation();
  if (isLoading) {
    return (
      <Card className="rounded-[12px] p-6 flex items-center justify-center">
        <p className="text-gray-500">{t("BizSchoolTeacher_Dashboard_Yuklanmoqda...")}</p>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="rounded-[12px] p-6 flex items-center justify-center">
        <p className="text-red-500">{t("BizSchoolTeacher_Dashboard_Xatolik yuz berdi")}</p>
      </Card>
    );
  }  // ==== Normalize data ====
  const classData = classResponse?.data || classResponse;

  const classTeacher = classData?.classTeacher || null;

  // 📌 IMPORTANT: Normalize subjects
  // useGetClassById usually returns classSubjects
  let classSubjects: any[] = [];
  if (classData?.classSubjects) {
    classSubjects = classData.classSubjects.map((item: any) => ({
      teacher: {
        id: item.teacher?.id || item.teacherId,
        fullname: item.teacher?.fullname || item.teacherName,
        photo: item.teacher?.photo,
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

  // Filter out deleted students
  const filteredStudents = rawStudents.filter((st: any) => {
    const status = String(st.status || st.classStatus || st.studentStatus || "").toUpperCase();
    return status !== "DELETE" && status !== "O'CHIRILGAN";
  });

  const getStatusWeight = (status?: string) => {
    const s = String(status || "").toUpperCase();
    if (s === "ACTIVE" || s === "FAOL") return 0;
    if (s === "FREEZ" || s === "FREEZE" || s === "FROZEN" || s === "MUZLATILGAN") return 1;
    if (s === "INACTIVE" || s === "NOFAOL" || s === "EXITE" || s === "CHIQUVCHI") return 2;
    if (s === "CHANGE") return 3;
    if (s === "ADD") return 4;
    return 99;
  };

  // Sort students by status priority, then alphabetically
  const students = [...filteredStudents].sort((a, b) => {
    const weightA = getStatusWeight(a.classStatus || a.status || a.studentStatus);
    const weightB = getStatusWeight(b.classStatus || b.status || b.studentStatus);
    if (weightA !== weightB) {
      return weightA - weightB;
    }
    return (a.fullname || "").localeCompare(b.fullname || "");
  });

  const hasClassTeacher = !!classTeacher?.fullname;
  const hasSubjects = classSubjects.length > 0;
  const hasStudents = students.length > 0;

  if (!hasClassTeacher && !hasSubjects && !hasStudents) {
    return (
      <Card className="rounded-[12px] col-span-2 p-6 flex items-center justify-center">
        <p className="text-gray-500">{t("BizSchoolTeacher_Dashboard_Mavjud emas")}</p>
      </Card>
    );
  }

  // Status ranglarini aniqlovchi funksiya
  const getStatusColor = (status?: string) => {
    const s = String(status || "").toUpperCase();
    switch (s) {
      case "ACTIVE":
      case "FAOL":
        return "border-green-500 text-green-600 bg-green-50";
      case "FREEZ":
      case "FREEZE":
      case "FROZEN":
      case "MUZLATILGAN":
        return "border-blue-500 text-blue-600 bg-blue-50";
      case "INACTIVE":
      case "NOFAOL":
      case "EXITE":
      case "CHIQUVCHI":
        return "border-yellow-500 text-yellow-600 bg-yellow-50";
      case "DELETE":
      case "O'CHIRILGAN":
        return "border-red-500 text-red-600 bg-red-50";
      case "CHANGE":
        return "border-orange-500 text-orange-600 bg-orange-50";
      case "ADD":
        return "border-teal-500 text-teal-600 bg-teal-50";
      default:
        return "border-gray-300 text-gray-500 bg-gray-50";
    }
  };

  const getStatusIcon = (status?: string) => {
    const s = String(status || "").toUpperCase();
    switch (s) {
      case "FREEZ":
      case "FREEZE":
      case "FROZEN":
      case "MUZLATILGAN":
        return <FaSnowflake className="w-3 h-3 mr-1 text-blue-500" />;
      case "ACTIVE":
      case "FAOL":
        return <FaFire className="w-3 h-3 mr-1 text-green-500" />;
      case "INACTIVE":
      case "NOFAOL":
      case "EXITE":
      case "CHIQUVCHI":
        return <BsFillPauseFill className="w-3 h-3 mr-1 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getStatusLabel = (status?: string) => {
    const s = String(status || "").toUpperCase();
    switch (s) {
      case "ACTIVE":
      case "FAOL":
        return t("BizSchoolTeacher_Dashboard_Faol");
      case "FREEZ":
      case "FREEZE":
      case "FROZEN":
      case "MUZLATILGAN":
        return t("BizSchoolTeacher_Dashboard_Muzlatilgan");
      case "INACTIVE":
      case "NOFAOL":
      case "EXITE":
      case "CHIQUVCHI":
        return t("BizSchoolTeacher_Dashboard_Nofaol");
      case "DELETE":
      case "O'CHIRILGAN":
        return t("BizSchoolTeacher_Dashboard_O'chirilgan");
      case "CHANGE":
        return t("BizSchoolTeacher_Dashboard_Guruh almashgan");
      case "ADD":
        return t("BizSchoolTeacher_Dashboard_Yangi qo'shilgan");
      default:
        return t("BizSchoolTeacher_Dashboard_Noma'lum");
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

      <Card className="rounded-[12px] col-span-2 p-4 sm:p-6 flex flex-col gap-6 bg-white">
        {hasClassTeacher && (
          <>
            <div>
              <h3 className="text-[14px] font-semibold text-[#101828] mb-4">
                {t("BizSchoolTeacher_Dashboard_Sinf rahbari")}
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

                {user.role !== "TEACHER" && (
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
                        {t("BizSchoolTeacher_Dashboard_O'qituvchini ko'rish")}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setOpenTeacherUpdate(true);
                          setSelectedTeacher(classTeacher);
                        }}
                        className="cursor-pointer">
                        <Pencil className="mr-2 h-4 w-4" />
                        {t("BizSchoolTeacher_Dashboard_Tahrirlash")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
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
                {t("BizSchoolTeacher_Dashboard_Fanlar o'qituvchilari")}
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

                    {user.role !== "TEACHER" && (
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
                            <Eye className="mr-2 h-4 w-4" /> {t("BizSchoolTeacher_Dashboard_O'qituvchini ko'rish")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setOpenTeacherUpdate(true);
                              setSelectedTeacher(item.teacher);
                            }}>
                            <Pencil className="mr-2 h-4 w-4" /> {t("BizSchoolTeacher_Dashboard_Tahrirlash")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {hasStudents && <div className="w-full h-[1px] bg-[#EAECF0]"></div>}
          </>
        )}

        {/* ===================== TALABALAR ===================== */}
        {hasStudents && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] font-semibold">
                {t("BizSchoolTeacher_Dashboard_Talabalar")} ({students.length})
              </h3>
            </div>

            <div className="flex flex-col gap-1">
              {students.map((st, index) => (
                <div
                  key={st.studentId}
                  className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2 max-w-[60%]">
                    <span className="text-[11px] text-gray-400 w-4 flex-shrink-0 sm:text-center text-left">{index + 1}</span>
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarImage
                        src={
                          st.photo ? `${BASE_URL_FILE}/${st.photo}` : undefined
                        }
                      />
                      <AvatarFallback className="bg-blue-100 text-blue-700 text-xs">
                        {st.fullname
                          ? st.fullname.charAt(0).toUpperCase()
                          : "U"}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] font-medium text-[#344054] truncate">
                        {st.fullname || `${t("BizSchoolTeacher_Dashboard_Talaba")} #${st.studentId}`}
                      </span>
                      {st.phone && (
                        <span className="text-[11px] text-[#667085] truncate">
                          +{st.phone}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-[6px] flex-shrink-0">
                    <span
                      className={`flex items-center px-1.5 py-[2px] rounded border text-[10px] font-medium ${getStatusColor(
                        st.classStatus || st.status || st.studentStatus,
                      )}`}>
                      {getStatusIcon(st.classStatus || st.status || st.studentStatus)}
                      {getStatusLabel(st.classStatus || st.status || st.studentStatus)}
                    </span>

                    {user?.role !== "TEACHER" && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-2 hover:bg-gray-100 rounded-lg">
                            <MoreVertical className="w-4 h-4 text-[#667085]" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[220px]">
                          <DropdownMenuItem
                            onClick={() => navigate(`/students/${st.id}`)}
                            className="cursor-pointer">
                            <Eye className="mr-2 h-4 w-4" />
                            {t("BizSchoolTeacher_Dashboard_Talabani ko'rish")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setOpenStudentUpdate(true);
                              setSelectedStudent(st);
                            }}
                            className="cursor-pointer">
                            <Pencil className="mr-2 h-4 w-4" />
                            {t("BizSchoolTeacher_Dashboard_Tahrirlash")}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer">
                            <PiHandCoinsDuotone className="mr-2 h-4 w-4" />
                            {t("BizSchoolTeacher_Dashboard_To'lov qilish")}
                          </DropdownMenuItem>

                          {/* Conditional Freeze/Unfreeze Button */}
                          {String(st.classStatus || st.status || st.studentStatus || "").toUpperCase() === "FREEZ" ||
                            String(st.classStatus || st.status || st.studentStatus || "").toUpperCase() === "FREEZE" ||
                            String(st.classStatus || st.status || st.studentStatus || "").toUpperCase() === "FROZEN" ? (
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedStudentId(st.id);
                                setSelectedStudent(st);
                                setOpenUnfreezeStudent(true);
                              }}
                              className="cursor-pointer text-green-600 hover:text-green-700 hover:bg-green-50">
                              <Sun className="mr-2 h-4 w-4 text-green-500" />
                              {t("BizSchoolTeacher_Dashboard_Muzlatishdan chiqarish")}
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedStudentId(st.id);
                                setSelectedStudent(st);
                                setOpenFreezeStudent(true);
                              }}
                              className="cursor-pointer text-orange-600 hover:text-orange-700 hover:bg-orange-50">
                              <Snowflake className="mr-2 h-4 w-4 text-orange-500" />
                              {t("BizSchoolTeacher_Dashboard_Muzlatish")}
                            </DropdownMenuItem>
                          )}

                          {String(st.classStatus || st.status || st.studentStatus || "").toUpperCase() === "EXITE" ||
                            String(st.classStatus || st.status || st.studentStatus || "").toUpperCase() === "INACTIVE" ? (
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedStudentId(st.studentId || st.id);
                                setSelectedStudent(st);
                                setReturnedStudent(true);
                              }}
                              className="cursor-pointer text-green-600 hover:text-green-700 hover:bg-green-50">
                              <RiUserUnfollowLine className="mr-2 h-4 w-4 text-green-500 rotate-180" />
                              {t("BizSchoolTeacher_Dashboard_Sinfga qaytarish")}
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedStudentId(st.studentId || st.id);
                                setSelectedStudent(st);
                                setOpenLeaveStudent(true);
                              }}
                              className="cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50">
                              <RiUserUnfollowLine className="mr-2 h-4 w-4 text-red-500" />
                              {t("BizSchoolTeacher_Dashboard_Sinfdan chiqarish")}
                            </DropdownMenuItem>
                          )}

                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedStudentId(st.id);
                              setSelectedStudent(st);
                              setOpenStudentDelete(true);
                            }}
                            className="cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50">
                            <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                            {t("BizSchoolTeacher_Dashboard_O'chirish")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </>
  );
}
