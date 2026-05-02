import { BsFillPauseFill } from "react-icons/bs";
import { HiOutlineUserRemove } from "react-icons/hi";
import { PiHandCoinsDuotone } from "react-icons/pi";
import { RiUserUnfollowLine } from "react-icons/ri";
import { FaSnowflake, FaFire } from "react-icons/fa";
import { Card } from "../ui/card";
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
import Setting from "../svg/Setting";
import Eye from "../svg/Eye";
import { BASE_URL_FILE } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { formatDate } from "@/lib/helpers/ui";
import { EyeIcon, Pencil, Snowflake, Sun, Trash2, UserCheck, ArrowRightLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useUpdateStudentsStatusMutation } from "@/features/student/studentApi";
import TeacherUpdate from "../_teachers/TeacherUpdate";
import { useState, useMemo } from "react";
import StudentUpdate from "../_students/StudentUpdate";

import StudentDelete from "../_students/StudentDelete";
import StudentFreezeModal from "../_students/StudentFreezModal";
import StudentUnfreezeModal from "../_students/StudentUnfreezeModal";
import StudentLeave from "../_students/StudentLeave";
import StudentReturn from "../_students/StudentReturn";
import PaymentAddModal from "./GroupPaymentModal"; // Import the PaymentAddModal
import StudentActivateFromProbation from "../_students/StudentActivateFromProbation";
import StudentDeleteInactive from "../_students/StudentDeleteInactive";
import StudentTransferModal from "../_students/StudentTransferModal";
import { useCounterStore } from "@/zustandStore/store";
import { toast } from "sonner";

// Define the StudentType enum
enum StudentType {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  PROBATION = "PROBATION",
  DELETE = "DELETE",
  FREEZ = "FREEZ",
  EXITE = "EXITE", // Note: "EXITE" not "EXIT" or "LEFT"
  CHANGE = "CHANGE",
  ADD = "ADD",
}

interface Course {
  name: string;
  price?: number;
  days?: number[];
  duration?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
}

interface Person {
  id: number;
  fullname: string;
  hasDebt?: boolean;
  phone: string;
  photo: string;
  status?: StudentType; // Updated to use StudentType
  studentStatus?: string;
  createAt?: string;
}

interface GroupData {
  id: number;
  name: string;
  branchId?: number;
  course?: Course;
  teachers?: Person[];
  students?: Person[];
}
// Status tartibi: Faol → Muzlatilgan → Nofaol → O'chirilgan → boshqalar
const statusOrder: Record<string, number> = {
  ACTIVE: 0,
  FREEZ: 1,
  INACTIVE: 2,
  DELETE: 3,
  EXITE: 4,
  CHANGE: 5,
  ADD: 6,
};

// Status ranglarini aniqlovchi funksiya
const getStatusColor = (status?: StudentType) => {
  switch (status) {
    case StudentType.ACTIVE:
      return "border-green-500 text-green-600 bg-green-50";
    case StudentType.PROBATION:
      return "border-purple-500 text-purple-600 bg-purple-50";
    case StudentType.FREEZ:
      return "border-blue-500 text-blue-600 bg-blue-50";
    case StudentType.INACTIVE:
      return "border-yellow-500 text-yellow-600 bg-yellow-50";
    case StudentType.DELETE:
      return "border-red-500 text-red-600 bg-red-50";
    case StudentType.EXITE:
      return "border-purple-500 text-purple-600 bg-purple-50";
    case StudentType.CHANGE:
      return "border-orange-500 text-orange-600 bg-orange-50";
    case StudentType.ADD:
      return "border-teal-500 text-teal-600 bg-teal-50";
    default:
      return "border-gray-300 text-gray-500 bg-gray-50";
  }
};



const getStatusLabel = (status?: StudentType, student?: Person) => {
  switch (status) {
    case StudentType.ACTIVE:
      return "Faol";
    case StudentType.PROBATION:
      if (student?.createAt) {
        return (
          <div className="flex flex-col items-center leading-none py-0.5">
            <span>Sinov</span>
            <span className="text-[7.5px] whitespace-nowrap opacity-90 mt-0.5">{formatDate(student.createAt)}</span>
          </div>
        );
      }
      return "Sinov muddati";
    case StudentType.FREEZ:
      return "Muzlatilgan";
    case StudentType.INACTIVE:
      return "Nofaol";
    case StudentType.DELETE:
      return "O'chirilgan";
    case StudentType.EXITE:
      return "Chiqib ketgan";
    case StudentType.CHANGE:
      return "Guruh almashgan";
    case StudentType.ADD:
      return "Yangi qo'shilgan";
    default:
      return "Noma'lum";
  }
};

const getEffectiveStatus = (s: Person): StudentType => {
  if (s.studentStatus === "DELETE") return StudentType.DELETE;
  if (s.studentStatus === "INACTIVE") return StudentType.INACTIVE;
  return s.status || StudentType.ACTIVE;
};

export default function GroupsInfoCard({
  groupData,
  refetch,
  branchId = 0,
}: {
  groupData: GroupData;
  refetch: () => void;
  branchId?: number;
}) {
  const { course, teachers = [], students = [] } = groupData;

  const filteredStudents = useMemo(() => {
    return students.filter(
      (s) => !(s.status === "INACTIVE" && s.studentStatus === "INACTIVE")
    );
  }, [students]);

  const sortedStudents = useMemo(() => {
    return [...filteredStudents].sort((a: any, b: any) => {
      const statusA = getEffectiveStatus(a);
      const statusB = getEffectiveStatus(b);
      const weightA = statusOrder[statusA] ?? 99;
      const weightB = statusOrder[statusB] ?? 99;

      if (weightA !== weightB) {
        return weightA - weightB;
      }
      return (a.fullname || "").localeCompare(b.fullname || "");
    });
  }, [filteredStudents]);

  // Accordion uchun guruhlar — getEffectiveStatus asosida to'g'ri filter, sorting olib tashlandi
  const activeStudents = useMemo(
    () => filteredStudents.filter((s) => {
      const es = getEffectiveStatus(s);
      return es === StudentType.ACTIVE || es === StudentType.FREEZ || es === StudentType.PROBATION;
    }),
    [filteredStudents]
  );
  const inactiveStudents = useMemo(
    () => sortedStudents.filter((s) => getEffectiveStatus(s) === StudentType.INACTIVE),
    [sortedStudents]
  );
  const deletedStudents = useMemo(
    () => sortedStudents.filter((s) => getEffectiveStatus(s) === StudentType.DELETE),
    [sortedStudents]
  );
  const { increment } = useCounterStore();

  const [openUpdateTeacher, setOpenUpdateTeacher] = useState<boolean>(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Person | null>(null);

  const [openDeleteStudent, setOpenDeleteStudent] = useState<boolean>(false);
  const [openInactiveDeleteStudent, setOpenInactiveDeleteStudent] = useState<boolean>(false);
  const [openLeaveStudent, setOpenLeaveStudent] = useState<boolean>(false);
  const [openTransferStudent, setOpenTransferStudent] = useState<boolean>(false);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(
    null
  );

  const [openUpdateStudent, setOpenUpdateStudent] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<Person | null>(null);

  const [openPaymentModal, setOpenPaymentModal] = useState<{
    open: boolean;
    student: Person | null;
  }>({
    open: false,
    student: null,
  });

  const [openFreezeStudent, setOpenFreezeStudent] = useState<boolean>(false);
  const [openUnfreezeStudent, setOpenUnfreezeStudent] =
    useState<boolean>(false);

  const [openProbationModal, setOpenProbationModal] = useState<boolean>(false);

  // Kunlarni tarjima qilish
  const [returnStudent, setReturnedStudent] = useState<boolean>(false);
  const dayLabels: Record<number, string> = {
    0: "Yakshanba",
    1: "Dushanba",
    2: "Seshanba",
    3: "Chorshanba",
    4: "Payshanba",
    5: "Juma",
    6: "Shanba",
  };

  const formattedDays =
    course?.days?.map((d) => dayLabels[d]).join(", ") || "-";
  const formattedStartDate = course?.startDate
    ? formatDate(course.startDate)
    : "-";
  const formattedEndDate = course?.endDate ? formatDate(course.endDate) : "-";
  const formattedStartTime = course?.startTime
    ? course.startTime.split("T")[1]?.substring(0, 5) ?? "-"
    : "-";

  const handleTeacherAction = (action: string, teacherId: number) => { };

  const renderStudent = (s: Person, index: number) => {
    const effectiveStatus = getEffectiveStatus(s);
    return (
      <div key={s.id} className="flex items-center justify-between mt-2">
        {effectiveStatus === StudentType.DELETE ? (
          <div className="flex items-center gap-2 flex-1 min-w-0 pr-2">
            <span className="text-[10px] text-gray-400 w-4 flex-shrink-0">
              {index + 1}
            </span>
            <Avatar className="w-7 h-7">
              <AvatarImage src={`${BASE_URL_FILE}/${s.photo}`} />
              <AvatarFallback className="text-[10px]">{s.fullname.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-[12px] font-medium text-[#344054] truncate">{s.fullname}</span>
              <span className="text-[10px] text-[#667085] truncate">+{s.phone}</span>
            </div>
          </div>
        ) : (
          <Link to={`/students/${s.id}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity flex-1 min-w-0 pr-2">
            <span className="text-[10px] text-gray-400 w-4 flex-shrink-0">
              {index + 1}
            </span>
            <div className="flex items-center justify-center w-2">
              {s.hasDebt ? (
                <div className="relative flex h-2.5 w-2.5" title="Qarzi bor">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600"></span>
                </div>
              ) : (
                <div className="relative flex h-2.5 w-2.5" title="Qarzi yo'q">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                </div>
              )}
            </div>
            <Avatar className="w-7 h-7">
              <AvatarImage src={`${BASE_URL_FILE}/${s.photo}`} />
              <AvatarFallback className="text-[10px]">{s.fullname.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-[12px] font-medium text-[#344054] hover:text-blue-600 transition-colors truncate">{s.fullname}</span>
              <span className="text-[10px] text-[#667085] truncate">+{s.phone}</span>
            </div>
          </Link>
        )}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span
            className={`flex items-center px-1.5 py-[1px] rounded flex-shrink-0 border text-[9px] font-medium ${getStatusColor(effectiveStatus)}`}>

            {getStatusLabel(effectiveStatus, s)}
          </span>
          {effectiveStatus !== StudentType.DELETE && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button><Setting /></button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[220px]">
                <Link to={`/students/${s.id}`} className="w-full gap-2">
                  <DropdownMenuItem className="cursor-pointer flex items-center">
                    <EyeIcon className="mr-2 h-4 w-4" />
                    Talabani ko'rish
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuItem
                  onClick={() => {
                    if (s.studentStatus === "INACTIVE") {
                      toast.error("U Faol talabalarda emas Studentni arxiveda chiqaring!");
                      return;
                    }
                    setSelectedStudent(s);
                    setOpenUpdateStudent(true);
                  }}
                  className="cursor-pointer">
                  <Pencil className="mr-2 h-4 w-4" />
                  Tahrirlash
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (s.studentStatus === "INACTIVE") {
                      toast.error("U Faol talabalarda emas Studentni arxiveda chiqaring!");
                      return;
                    }
                    setOpenPaymentModal({ open: true, student: s });
                  }}
                  className="cursor-pointer">
                  <PiHandCoinsDuotone className="mr-2 h-4 w-4" />
                  To'lov qilish
                </DropdownMenuItem>
                {s.status === StudentType.FREEZ ? (
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedStudentId(s.id);
                      setSelectedStudent(s);
                      setOpenUnfreezeStudent(true);
                    }}
                    className="cursor-pointer text-green-600 hover:text-green-700 hover:bg-green-50">
                    <Sun className="mr-2 h-4 w-4 text-green-500" />
                    Muzlatishdan chiqarish
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    onClick={() => {
                      if (s.studentStatus === "INACTIVE") {
                        toast.error("U Faol talabalarda emas Studentni arxiveda chiqaring!");
                        return;
                      }
                      setSelectedStudentId(s.id);
                      setSelectedStudent(s);
                      setOpenFreezeStudent(true);
                    }}
                    className="cursor-pointer text-orange-600 hover:text-orange-700 hover:bg-orange-50">
                    <Snowflake className="mr-2 h-4 w-4 text-orange-500" />
                    Muzlatish
                  </DropdownMenuItem>
                )}
                {effectiveStatus === StudentType.PROBATION && (
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedStudentId(s.id);
                      setSelectedStudent(s);
                      setOpenProbationModal(true);
                    }}
                    className="cursor-pointer text-purple-600 hover:text-purple-700 hover:bg-purple-50">
                    <UserCheck className="mr-2 h-4 w-4 text-purple-500" />
                    Sinov darsidan chiqarish
                  </DropdownMenuItem>
                )}
                {(effectiveStatus === StudentType.EXITE || effectiveStatus === StudentType.INACTIVE) ? (
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedStudentId(s.id);
                      setSelectedStudent(s);
                      setReturnedStudent(true);
                    }}
                    className="cursor-pointer text-green-600 hover:text-green-700 hover:bg-green-50">
                    <RiUserUnfollowLine className="mr-2 h-4 w-4 text-green-500 rotate-180" />
                    Guruhga qaytarish
                  </DropdownMenuItem>
                ) : (
                  <>
                    {effectiveStatus === StudentType.ACTIVE && (
                      <DropdownMenuItem
                        onClick={() => {
                          setSelectedStudentId(s.id);
                          setSelectedStudent(s);
                          setOpenTransferStudent(true);
                        }}
                        className="cursor-pointer text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                        <ArrowRightLeft className="mr-2 h-4 w-4 text-blue-500" />
                        Guruhga ko'chirish
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={() => {
                        setSelectedStudentId(s.id);
                        setSelectedStudent(s);
                        setOpenLeaveStudent(true);
                      }}
                      className="cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50">
                      <RiUserUnfollowLine className="mr-2 h-4 w-4 text-red-500" />
                      Guruhdan chiqarish
                    </DropdownMenuItem>
                  </>
                )}
                {effectiveStatus === StudentType.INACTIVE && (
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedStudent(s);
                      setOpenInactiveDeleteStudent(true);
                    }}
                    className="cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50">
                    <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                    O'chirish
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <TeacherUpdate
        teacher={selectedTeacher}
        open={openUpdateTeacher}
        setOpen={setOpenUpdateTeacher}
        onSuccess={refetch}
      />
      <StudentUpdate
        student={selectedStudent}
        open={openUpdateStudent}
        setOpen={setOpenUpdateStudent}
        onSuccess={refetch}
        studentId={selectedStudent?.id}
      />

      <StudentLeave
        studentId={selectedStudentId || 0}
        groupId={groupData.id}
        studentName={selectedStudent?.fullname || ""}
        open={openLeaveStudent}
        setOpen={setOpenLeaveStudent}
        onSuccess={() => {
          refetch();
          increment();
        }}
      />
      <StudentTransferModal
        studentId={selectedStudentId || 0}
        oldGroupId={groupData.id}
        studentName={selectedStudent?.fullname || ""}
        open={openTransferStudent}
        setOpen={setOpenTransferStudent}
        onSuccess={() => {
          refetch();
          increment();
        }}
      />
      <StudentReturn
        studentId={selectedStudentId || 0}
        groupId={groupData.id}
        studentName={selectedStudent?.fullname || ""}
        open={returnStudent}
        setOpen={setReturnedStudent}
        isArchived={selectedStudent?.studentStatus === "INACTIVE"}
        onSuccess={() => {
          refetch();
          increment();
        }}
      />
      {/* Freeze Modal (with date pickers and reasons) */}
      <StudentFreezeModal
        studentId={selectedStudentId || 0}
        studentName={selectedStudent?.fullname || ""}
        open={openFreezeStudent}
        setOpen={setOpenFreezeStudent}
        onSuccess={() => {
          refetch();
          increment();
        }}
        groupId={groupData.id}
      />

      {/* Unfreeze Modal (simple confirmation) */}
      <StudentUnfreezeModal
        studentId={selectedStudentId || 0}
        groupId={groupData.id}
        studentName={selectedStudent?.fullname || ""}
        open={openUnfreezeStudent}
        setOpen={setOpenUnfreezeStudent}
        onSuccess={() => {
          refetch();
          increment();
        }}
      />

      {/* Sinov darsidan chiqarish Modal */}
      <StudentActivateFromProbation
        open={openProbationModal}
        setOpen={setOpenProbationModal}
        studentId={selectedStudentId || 0}
        studentName={selectedStudent?.fullname || ""}
        groupId={groupData.id}
        branchId={branchId || groupData.branchId || 0}
        onSuccess={() => {
          refetch();
          increment();
        }}
      />

      {/* Payment Add Modal */}
      <PaymentAddModal
        open={openPaymentModal}
        onClose={() => setOpenPaymentModal({ open: false, student: null })}
        onSuccess={() => {
          refetch();
          increment();
        }}
        group={{
          id: groupData.id,
          name: groupData.name,
          price: groupData.course?.price,
          courseName: groupData.course?.name,
        }}
      />
      {/* Delete INACTIVE Student Modal */}
      <StudentDeleteInactive
        studentId={selectedStudent?.id || 0}
        groupId={groupData?.id || 0}
        studentName={selectedStudent?.fullname || ""}
        open={openInactiveDeleteStudent}
        setOpen={setOpenInactiveDeleteStudent}
        onSuccess={() => {
          refetch();
          increment();
        }}
      />

      <Card className="md:col-span-2 flex-shrink-0 w-full rounded-[12px] md:p-[16px] p-3 flex flex-col gap-2 h-fit">
        {/* Kurs haqida ma'lumot */}
        <div className="bg-[#F9FAFB] rounded-[10px] px-3 py-2">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="course-info" className="border-0">
              <AccordionTrigger className="text-[14px] font-medium no-underline hover:no-underline py-2">
                Ma'lumotlar
              </AccordionTrigger>
              <AccordionContent className="text-[14px] text-gray-600">
                <div className="w-full h-[1px] bg-[#EAECF0] mb-2"></div>
                <InfoRow label="Kurs nomi" value={course?.name || "-"} badge />
                <InfoRow
                  label="Kurs to'lovi"
                  value={
                    course?.price
                      ? `${course.price.toLocaleString()} so'm`
                      : "-"
                  }
                />
                <InfoRow label="O'qish kunlari" value={formattedDays} />
                <InfoRow
                  label="O'qish vaqti"
                  value={`90 daqiqa / ${formattedStartTime}`}
                />
                <InfoRow
                  label="O'qish davomiyligi"
                  value={`${formattedStartDate} - ${formattedEndDate}`}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* O'qituvchilar */}
        <div className="bg-[#F9FAFB] rounded-[10px] px-3 py-2">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="teachers" className="border-0">
              <AccordionTrigger className="text-[14px] font-medium no-underline hover:no-underline py-2">
                O'qituvchilar
              </AccordionTrigger>
              <AccordionContent className="text-[14px] text-gray-600">
                <div className="w-full h-[1px] bg-[#EAECF0] mb-2"></div>
                {teachers.length > 0 ? (
                  teachers.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={`${BASE_URL_FILE}/${t.photo}`} />
                          <AvatarFallback className="text-xs">
                            {t.fullname.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-[13px] font-medium text-[#344054]">
                            {t.fullname}
                          </span>
                          <span className="text-[11px] text-[#667085]">
                            +{t.phone}
                          </span>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button>
                            <Setting />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[200px]">
                          <Link
                            to={`/teachers/${t.id}`}
                            className="flex items-center gap-2 w-full">
                            <DropdownMenuItem
                              onClick={() => handleTeacherAction("view", t.id)}
                              className="cursor-pointer w-full">
                              <EyeIcon className="mr-2 h-4 w-4" />
                              Ko'rish
                            </DropdownMenuItem>
                          </Link>

                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => {
                              setOpenUpdateTeacher(true);
                              setSelectedTeacher(t);
                            }}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Tahrirlash
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 mt-2">
                    O'qituvchilar yo'q
                  </p>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Talabalar */}
        <div className="bg-[#F9FAFB] rounded-[10px] px-3 py-2 flex flex-col gap-1">

          {/* 1. Faol va Muzlatilganlar — doim ochiq (accordion emas) */}
          <div>
            <div className="flex items-center gap-2 py-1.5">
              <span className="text-[14px] font-medium">Talabalar</span>
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-green-100 text-green-700">
                {activeStudents.length}
              </span>
            </div>
            <div className="w-full h-[1px] bg-[#EAECF0] mb-1.5" />
            {activeStudents.length > 0 ? (
              activeStudents.map((s, index) => renderStudent(s, index))
            ) : (
              <p className="text-sm text-gray-500">Talabalar mavjud emas</p>
            )}
          </div>

          {/* 2. Nofaol talabalar — accordion */}
          {inactiveStudents.length > 0 && (
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="inactive-students" className="border-0">
                <AccordionTrigger className="text-[14px] font-medium no-underline hover:no-underline py-2">
                  <div className="flex items-center gap-2">
                    <span>Nofaol talabalar</span>
                    <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                      {inactiveStudents.length}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="w-full h-[1px] bg-[#EAECF0] mb-2" />
                  {inactiveStudents.map((s, index) => renderStudent(s, index))}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}

          {/* 3. O'chirilgan talabalar — accordion */}
          {deletedStudents.length > 0 && (
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="deleted-students" className="border-0">
                <AccordionTrigger className="text-[14px] font-medium no-underline hover:no-underline py-2">
                  <div className="flex items-center gap-2">
                    <span>O'chirilgan talabalar</span>
                    <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                      {deletedStudents.length}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="w-full h-[1px] bg-[#EAECF0] mb-2" />
                  {deletedStudents.map((s, index) => renderStudent(s, index))}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}

        </div>

      </Card>
    </>
  );
}

// 🔹 Kichik yordamchi komponent (ma'lumot qatorlari uchun)
function InfoRow({
  label,
  value,
  badge = false,
}: {
  label: string;
  value: string;
  badge?: boolean;
}) {
  return (
    <div className="flex items-center justify-between mt-[8px]">
      <span className="text-[12px] text-[#344054]">{label}</span>
      {badge ? (
        <span className="flex items-center px-2 py-[2px] rounded-full border text-xs font-medium border-[#E9D7FE] bg-[#F9F5FF] text-purple-700">
          {value}
        </span>
      ) : (
        <span className="text-[12px] text-[#344054]">{value}</span>
      )}
    </div>
  );
}
