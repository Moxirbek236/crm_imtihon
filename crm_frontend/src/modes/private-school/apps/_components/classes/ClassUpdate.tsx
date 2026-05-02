import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, AlertCircle } from "lucide-react";
import UserInviteModal from "@/components/_groups/UserInviteModal";
import InvitedUsers from "@/components/_groups/InvitedUsers";
import { useGetSubjectsByClassQuery } from "@/features/subjects/subjectsApi";
import {
  useGetClassByIdQuery,
  useUpdateClassMutation,
} from "@/features/classes/classApi";
import { useGetAllRoomsQuery } from "@/features/room/roomApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { toast } from "sonner";

interface User {
  id: string;
  fullname: string;
  email?: string;
  phone?: string;
  photo?: string | null;
}

interface Teacher {
  id: number;
  fullname: string;
}

interface Subject {
  id: number;
  name: string;
  teachers: Teacher[];
}

interface Room {
  id: number;
  name: string;
}

export default function ClassUpdate({
  onClose,
  open,
  classId,
}: {
  onClose: () => void;
  open: boolean;
  classId: any;
}) {
  const [price, setPrice] = useState<string>("");
  const [classNumber, setClassNumber] = useState<string>("3");
  const [classLetter, setClassLetter] = useState<string>("D");
  const [roomId, setRoomId] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [classTeacher, setClassTeacher] = useState<User | null>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [subjectTeachers, setSubjectTeachers] = useState<
    Record<number, string>
  >({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const branchId = useSelector((state: RootState) => state.branch.branchId);

  // API Queries
  const { data: subjectsData, isLoading: subjectsLoading } =
    useGetSubjectsByClassQuery(
      { branchId, classNumber: parseInt(classNumber) },
      { skip: !open || !classNumber },
    );

  const { data: roomsData, isLoading: roomsLoading } = useGetAllRoomsQuery(
    branchId,
    { skip: !open || !branchId },
  );

  const { data: classDataOne, isLoading: classLoading } = useGetClassByIdQuery(
    classId,
    { skip: !open || !classId },
  );

  const [updateClass, { isLoading: isUpdating }] = useUpdateClassMutation();

  const subjects: Subject[] = subjectsData?.data || [];
  const rooms: Room[] = roomsData?.data || [];

  // classNumber o'zgarganda subjectTeachers ni tozalash
  // (Eski sinfning fan ID lari yangi sinfga to'g'ri kelmaydi → server 500 beradi)
  const handleClassNumberChange = (value: string) => {
    setClassNumber(value);
    setSubjectTeachers({});
  };

  // API dan to'liq ma'lumotlarni olish
  useEffect(() => {
    if (classDataOne && open) {
      // classDataOne ichidagi strukturani tekshiring
      // Ba'zi API lar {data: {...}} qaytaradi, ba'zilari to'g'ridan-to'g'ri {...}
      const c = classDataOne.data || classDataOne;

      // classNumber va classLatter to'g'ridan-to'g'ri keladi
      if (c.classNumber) {
        setClassNumber(c.classNumber.toString());
      }
      if (c.classLatter) {
        setClassLetter(c.classLatter);
      }

      setPrice(c.price?.toString() || "");
      setRoomId(c.roomId?.toString() || "");
      setDescription(c.description || "");

      // Class teacher
      if (c.classTeacher) {
        setClassTeacher({
          id: c.classTeacher.id.toString(),
          fullname: c.classTeacher.fullname,
          email: c.classTeacher.email,
          phone: c.classTeacher.phone,
          photo: c.classTeacher.photo,
        });
      }

      // Students
      if (c.classStudents && Array.isArray(c.classStudents)) {
        setStudents(
          c.classStudents.map((item: any) => ({
            id: item.id.toString(),
            fullname: item.fullname,
            photo: item.photo,
          })),
        );
      }

      // Subject teachers — avval tozalab, keyin to'ldiramiz
      setSubjectTeachers({});
      if (c.classSubjects && Array.isArray(c.classSubjects)) {
        const subjectTeachersMap: Record<number, string> = {};
        c.classSubjects.forEach((item: any) => {
          if (item.subject && item.teacher) {
            subjectTeachersMap[item.subject.id] = item.teacher.id.toString();
          }
        });
        setSubjectTeachers(subjectTeachersMap);
      }
    }
  }, [classDataOne, open]);

  const handleClose = () => {
    onClose();
    setPrice("");
    setClassNumber("3");
    setClassLetter("D");
    setRoomId("");
    setDescription("");
    setClassTeacher(null);
    setStudents([]);
    setSubjectTeachers({});
    setErrors({});
  };

  const handleRemoveTeacher = () => {
    setClassTeacher(null);
  };

  const handleRemoveStudent = (id: string) => {
    setStudents(students.filter((s) => s.id !== id));
  };

  const handleAddTeacher = (users: User[]) => {
    if (users.length > 0) {
      setClassTeacher(users[0]);
    }
  };

  const handleAddStudent = (users: User[]) => {
    const newStudents = users.filter(
      (newStudent) => !students.find((s) => s.id === newStudent.id),
    );
    if (newStudents.length > 0) {
      setStudents([...students, ...newStudents]);
    }
  };

  const handleSubjectTeacherChange = (subjectId: number, teacherId: string) => {
    setSubjectTeachers((prev) => ({
      ...prev,
      [subjectId]: teacherId,
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!price || parseFloat(price) <= 0) {
      newErrors.price = "To'lov summasi kiritilishi shart";
    }
    if (!roomId) {
      newErrors.roomId = "Xona tanlanishi shart";
    }
    if (!classTeacher) {
      newErrors.classTeacher = "Sinf rahbari tanlanishi shart";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error("Iltimos, barcha majburiy maydonlarni to'ldiring");
      return;
    }

    if (!classId) {
      toast.error("Sinf identifikatori topilmadi");
      return;
    }

    try {
      // subjectTeachers map dagi barcha tanlanganlarni yuborish
      // (subjects API yuklanmagan bo'lsa ham bo'sh array yuborilmaydi)
      const subjectsArray = Object.entries(subjectTeachers)
        .filter(([, teacherId]) => !!teacherId)
        .map(([subjectId, teacherId]) => ({
          subjectId: parseInt(subjectId),
          teacherId: parseInt(teacherId),
        }));

      const requestBody = {
        branchId: Number(branchId),
        price: parseFloat(price),
        classNumber: parseInt(classNumber),
        classLatter: classLetter,
        classTeacherId: Number(classTeacher!.id),
        studentId: students.map((s) => Number(s.id)),
        roomId: parseInt(roomId),
        subjects: subjectsArray,
        description: description,
      };

      console.log("📤 PATCH body:", requestBody);

      await updateClass({
        id: Number(classId),
        body: requestBody,
      }).unwrap();

      toast.success("Sinf muvaffaqiyatli tahrirlandi");
      handleClose();
    } catch (error: any) {
      console.error("Sinf tahrirlashda xato:", error);
      const message =
        error?.data?.message ||
        error?.message ||
        "Sinf tahrirlashda xatolik yuz berdi";
      toast.error(message);
    }
  };

  return (
    <>
      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${
          open ? "right-0" : "-right-[480px]"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Sinfni tahrirlash
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Sinf ma'lumotlarini yangilang.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Loading state */}
            {classLoading && (
              <div className="text-center text-gray-500 text-sm py-4">
                Ma'lumotlar yuklanmoqda...
              </div>
            )}

            {/* To'lov summasi */}
            <div>
              <Label
                htmlFor="price"
                className="text-sm font-medium text-gray-700 block mb-2"
              >
                To'lov summasi <span className="text-red-500">*</span>
              </Label>
              <Input
                id="price"
                type="number"
                placeholder="120000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={errors.price ? "border-red-500" : ""}
              />
              {errors.price && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.price}
                </p>
              )}
            </div>

            {/* Sinf raqami va Sinf harfi - Row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium text-gray-700 block mb-2">
                  Sinf raqami <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={classNumber}
                  onValueChange={handleClassNumberChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num) => (
                      <SelectItem key={num} value={num.toString()}>
                        {num}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-700 block mb-2">
                  Sinf harfi <span className="text-red-500">*</span>
                </Label>
                <Select value={classLetter} onValueChange={setClassLetter}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((letter) => (
                      <SelectItem key={letter} value={letter}>
                        {letter}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Tavsif */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-2">
                Tavsif
              </Label>
              <Textarea
                placeholder="Sinf haqida qo'shimcha ma'lumot..."
                className="min-h-[80px] resize-none"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Xona */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-2">
                Xona <span className="text-red-500">*</span>
              </Label>
              <Select value={roomId} onValueChange={setRoomId}>
                <SelectTrigger
                  className={`w-full ${errors.roomId ? "border-red-500" : ""}`}
                >
                  <SelectValue placeholder="Xonani tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {roomsLoading ? (
                    <div className="p-2 text-sm text-gray-500">
                      Yuklanmoqda...
                    </div>
                  ) : rooms.length === 0 ? (
                    <div className="p-2 text-sm text-gray-500">
                      Xonalar topilmadi
                    </div>
                  ) : (
                    rooms.map((room) => (
                      <SelectItem key={room.id} value={room.id.toString()}>
                        {room.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {errors.roomId && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.roomId}
                </p>
              )}
            </div>

            {/* Fanlar - Dinamik */}
            {subjectsLoading ? (
              <div className="text-center text-gray-500 text-sm py-4">
                Fanlar yuklanmoqda...
              </div>
            ) : subjects.length === 0 ? (
              <div className="text-center text-gray-500 text-sm py-4">
                Bu sinf uchun fanlar topilmadi
              </div>
            ) : (
              subjects.map((subject) => (
                <div key={subject.id}>
                  <Label className="text-sm font-medium text-gray-700 block mb-2">
                    {subject.name}
                  </Label>
                  <Select
                    value={subjectTeachers[subject.id] || ""}
                    onValueChange={(value) =>
                      handleSubjectTeacherChange(subject.id, value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="O'qituvchini tanlang" />
                    </SelectTrigger>
                    <SelectContent>
                      {subject.teachers.length === 0 ? (
                        <div className="p-2 text-sm text-gray-500">
                          O'qituvchilar topilmadi
                        </div>
                      ) : (
                        subject.teachers.map((teacher) => (
                          <SelectItem
                            key={teacher.id}
                            value={teacher.id.toString()}
                          >
                            {teacher.fullname}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              ))
            )}

            {/* Sinf rahbari */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-2">
                Sinf rahbari <span className="text-red-500">*</span>
                {classTeacher && (
                  <span className="ml-2 text-purple-600 text-xs">
                    (1 tanlandi)
                  </span>
                )}
              </Label>

              {classTeacher && (
                <InvitedUsers
                  invitedUser={classTeacher}
                  onRemove={handleRemoveTeacher}
                />
              )}

              {!classTeacher && (
                <UserInviteModal
                  userType="teacher"
                  selectedUsers={handleAddTeacher}
                />
              )}

              {errors.classTeacher && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.classTeacher}
                </p>
              )}
            </div>

            {/* O'quvchilar */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-3">
                O'quvchilar
                {students.length > 0 && (
                  <span className="ml-2 text-purple-600 text-xs">
                    ({students.length} tanlandi)
                  </span>
                )}
              </Label>

              {students.length > 0 &&
                students.map((student) => (
                  <InvitedUsers
                    key={student.id}
                    invitedUser={student}
                    onRemove={handleRemoveStudent}
                  />
                ))}

              <UserInviteModal
                userType="student"
                selectedUsers={handleAddStudent}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <Button
              type="button"
              onClick={handleClose}
              variant="outline"
              className="px-5 py-2.5 text-sm font-medium"
            >
              Bekor qilish
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isUpdating || classLoading}
              className="px-5 py-2.5 text-sm font-medium bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400"
            >
              {isUpdating ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
