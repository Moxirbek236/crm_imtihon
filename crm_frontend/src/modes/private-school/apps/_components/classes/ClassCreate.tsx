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
import { X, Plus, AlertCircle } from "lucide-react";
import UserInviteModal from "@/components/_groups/UserInviteModal";
import InvitedUsers from "@/components/_groups/InvitedUsers";
import { useGetSubjectsByClassQuery } from "@/features/subjects/subjectsApi";
import { useCreateClassMutation } from "@/features/classes/classApi";
import { useGetAllRoomsQuery } from "@/features/room/roomApi";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { letters } from "@/lib/constants";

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
  // teachers associated with subjects might have id as number or string?
  // Checking usage: parseInt(classTeacher!.id) suggests string id for classTeacher.
  // BUT Subject response usually returns teachers with numeric IDs or string IDs?
  // Let's assume consistent with usage.
}

interface Subject {
  id: number;
  name: string;
  teachers: { id: number; fullname: string }[];
}

interface Room {
  id: number;
  name: string;
}

const formatNumber = (value: string | number) => {
  if (!value) return "";
  return value
    .toString()
    .replace(/\D/g, "") // raqam bo'lmaganlarni olib tashlaydi
    .replace(/\B(?=(\d{3})+(?!\d))/g, " "); // 1000 likka ajratish
};

interface ClassCreateProps {
  open?: boolean;
  setOpen?: (open: boolean) => void;
}

export default function ClassCreate({
  open: externalOpen,
  setOpen: setExternalOpen
}: ClassCreateProps = {}) {
  const [internalOpen, setInternalOpen] = useState(false);

  // Use external if provided, else internal
  const isOpen = externalOpen !== undefined ? externalOpen : internalOpen;
  const setIsOpen = setExternalOpen || setInternalOpen;

  const [className, setClassName] = useState<string>("");
  const [classNumber, setClassNumber] = useState<string>("1");
  const [classLetter, setClassLetter] = useState<string>("A");
  const [roomId, setRoomId] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [classTeacher, setClassTeacher] = useState<User | null>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [subjectTeachers, setSubjectTeachers] = useState<
    Record<number, string>
  >({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { branchId } = useAuth();

  // API Queries
  const { data: subjectsData, isLoading: subjectsLoading } =
    useGetSubjectsByClassQuery(
      { branchId, classNumber: parseInt(classNumber) },
      { skip: !isOpen || !classNumber }
    );

  const { data: roomsData, isLoading: roomsLoading } = useGetAllRoomsQuery(
    branchId,
    { skip: !isOpen || !branchId }
  );

  const [createClass, { isLoading: isCreating }] = useCreateClassMutation();

  const subjects: Subject[] = subjectsData?.data || [];
  const rooms: Room[] = roomsData?.data || [];
  const [price, setPrice] = useState<string>("");
  const [priceDisplay, setPriceDisplay] = useState<string>("");

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, ""); // faqat raqam
    setPrice(raw); // backend uchun sof raqam

    const formatted = formatNumber(raw);
    setPriceDisplay(formatted); // user ko'radi
  };

  const handleOpen = () => setIsOpen(true);

  const handleClose = () => {
    setIsOpen(false);
    setClassName("");
    setPrice("");
    setPriceDisplay("");
    setClassNumber("1");
    setClassLetter("A");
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

  const handleAddStudent = (user: User) => {
    if (!students.find((s) => s.id === user.id)) {
      setStudents([...students, user]);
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

    try {
      // Subjects array yaratish - faqat tanlangan fanlar uchun
      const subjectsArray = Object.entries(subjectTeachers)
        .filter(([_, teacherId]) => teacherId) // Faqat o'qituvchi tanlangan fanlar
        .map(([subjectId, teacherId]) => ({
          subjectId: parseInt(subjectId),
          teacherId: parseInt(teacherId),
        }));

      const requestBody = {
        branchId,
        name: className,
        price: parseFloat(price),
        classNumber: parseInt(classNumber),
        classLatter: classLetter,
        classTeacherId: parseInt(classTeacher!.id),
        studentId: students.map((s) => parseInt(s.id)),
        roomId: parseInt(roomId),
        subjects: subjectsArray,
        description: description,
      };

      await createClass(requestBody).unwrap();

      toast.success("Sinf muvaffaqiyatli yaratildi");
      handleClose();
    } catch (error: any) {
      console.error("Sinf yaratishda xato:", error);
      const message =
        error?.data?.message ||
        error?.message ||
        "Sinf yaratishda xatolik yuz berdi";
      toast.error(message);
    }
  };

  return (
    <>
      {externalOpen === undefined && (
        <Button
          onClick={handleOpen}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 h-10 rounded-lg">
          <Plus size={16} />
          Sinf qo'shish
        </Button>
      )}

      {/* Overlay */}
      {isOpen && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${isOpen ? "right-0" : "-right-[480px]"
          }`}>
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Sinf qo'shish
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Bu sinfdagi xona guruxlarga qo'shishingiz mumkin.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* To'lov summasi */}
            <div>
              <Label
                htmlFor="price"
                className="text-sm font-medium text-gray-700 block mb-2">
                To'lov summasi <span className="text-red-500">*</span>
              </Label>
              <Input
                id="price"
                type="text"
                placeholder="120 000"
                value={priceDisplay}
                onChange={handlePriceChange}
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
                <Select value={classNumber} onValueChange={setClassNumber}>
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
                    {letters.map((letter) => (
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
                  className={`w-full ${errors.roomId ? "border-red-500" : ""}`}>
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
                    }>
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
                            value={teacher.id.toString()}>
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
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <Button
              type="button"
              onClick={handleClose}
              variant="outline"
              className="px-5 py-2.5 text-sm font-medium">
              Bekor qilish
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isCreating}
              className="px-5 py-2.5 text-sm font-medium bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400">
              {isCreating ? "Yaratilmoqda..." : "Saqlash"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
