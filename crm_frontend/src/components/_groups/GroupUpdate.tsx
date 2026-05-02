import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Calendar, Clock, AlertCircle } from "lucide-react";
import {
  useUpdateGroupMutation,
  useGetAllGroupsQuery,
  useGetGroupByIdQuery,
} from "@/features/group/groupApi";
import { useGetAllCoursesQuery } from "@/features/courses/courseApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useGetAllRoomsQuery } from "@/features/room/roomApi";
import { days } from "@/lib/constants";
import InvitedUsers from "./InvitedUsers";
import UserInviteModal from "./UserInviteModal";
import { toast } from "sonner";
import { groupSchema, type GroupFormData } from "@/zodSchemas/groupSchema";
import { Spinner } from "../ui/spinner";
import { useCounterStore } from "@/zustandStore/store";

interface Course {
  id: number;
  name: string;
}

interface Room {
  id: number;
  name: string;
}

interface EditGroupProps {
  groupId: number;
  open: boolean;
  onClose: () => void;
}

export default function GroupUpdate({
  groupId,
  open,
  onClose,
}: EditGroupProps) {
  const branchId = useSelector((state: RootState) => state.branch.branchId);
  const { increment } = useCounterStore();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [updateGroup, { isLoading: isUpdating }] = useUpdateGroupMutation();
  const { refetch } = useGetAllGroupsQuery(
    { branchId, status: "ACTIVE" },
    { skip: !branchId || !open }
  );

  const { data: groupData, isLoading: groupLoading } = useGetGroupByIdQuery(
    {
      id: groupId,
      branchId,
    },
    { skip: !branchId || !groupId || !open }
  );

  const { data: coursesData, isLoading: coursesLoading } =
    useGetAllCoursesQuery(branchId as number, { skip: !branchId || !open });
  const { data: roomsData, isLoading: roomsLoading } = useGetAllRoomsQuery(
    branchId,
    { skip: !branchId || !open }
  );

  const rooms: Room[] = roomsData?.data || [];
  const courses: Course[] = coursesData?.data || [];
  const group = groupData;

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<GroupFormData>({
    resolver: zodResolver(groupSchema),
    defaultValues: {
      groupName: "",
      courseId: "",
      roomId: "",
      selectedDays: [],
      startTime: "",
      startDate: "",
      endDate: "",
      selectedTeachers: [],
      selectedStudents: [],
    },
  });

  const selectedDays = watch("selectedDays");
  const selectedTeachers = watch("selectedTeachers") || [];
  const selectedStudents = watch("selectedStudents") || [];

  // Guruh ma'lumotlarini yuklash
  useEffect(() => {
    if (open && group && courses.length > 0 && rooms.length > 0) {
      const currentCourse = courses.find(
        (course) => course.name === group.course?.name
      );
      const currentRoom = rooms.find((room) => room.name === group.room?.name);

      setValue("groupName", group.name || "");
      setValue("courseId", currentCourse ? currentCourse.id.toString() : "");
      setValue("roomId", currentRoom ? currentRoom.id.toString() : "");
      setValue("selectedDays", group.course?.days || []);

      if (group.students && group.students.length > 0) {
        const formattedStudents = group.students
          .filter(
            (s: any) => s.status === "ACTIVE" && s.studentStatus === "ACTIVE"
          )
          .map((s: any) => ({
            id: s.id,
            fullname: s.fullname,
            photo: s.photo,
            phone: s.phone,
          }));
        setValue("selectedStudents", formattedStudents);
      }

      if (group.teachers && group.teachers.length > 0) {
        const formattedTeachers = group.teachers.map((t) => ({
          id: t.id,
          fullname: t.fullname,
          photo: t.photo,
          phone: t.phone,
        }));
        setValue("selectedTeachers", formattedTeachers);
      }

      // StartTime - UTC vaqtdan to'g'ridan-to'g'ri
      if (group.course?.startTime) {
        const time = group.course.startTime.split("T")[1].substring(0, 5);
        setValue("startTime", time);
      }

      // StartDate - dd/mm/yyyy formatida
      if (group.course?.startDate) {
        const date = group.course.startDate.split("T")[0];
        const [year, month, day] = date.split("-");
        setValue("startDate", `${day}/${month}/${year}`);
      }

      // EndDate - dd/mm/yyyy formatida
      if (group.course?.endDate) {
        const date = group.course.endDate.split("T")[0];
        const [year, month, day] = date.split("-");
        setValue("endDate", `${day}/${month}/${year}`);
      }
    }
  }, [open, group, courses, rooms, setValue]);

  const handleClose = (): void => {
    onClose();
    reset();
  };

  const handleRemoveStudent = (id: string) => {
    const updatedStudents = selectedStudents.filter(
      (user) => user.id !== Number(id)
    );
    setValue("selectedStudents", updatedStudents);
  };

  const handleRemoveTeacher = (id: string) => {
    const updatedTeachers = selectedTeachers.filter(
      (user) => user.id !== Number(id)
    );
    setValue("selectedTeachers", updatedTeachers);
  };

  const toggleDay = (day: number): void => {
    const currentDays = selectedDays || [];
    const newDays = currentDays.includes(day)
      ? currentDays.filter((d) => d !== day)
      : [...currentDays, day];
    setValue("selectedDays", newDays);
  };

  // dd/mm/yyyy -> yyyy-mm-dd
  const convertDateToISO = (dateStr: string): string => {
    const parts = dateStr.split("/");
    if (parts.length === 3) {
      const [day, month, year] = parts;
      return `${year}-${month}-${day}`;
    }
    return dateStr; // Agar allaqachon yyyy-mm-dd formatida bo'lsa
  };

  const onSubmit = async (data: GroupFormData): Promise<void> => {
    try {
      setErrorMessage(null);

      // StartTime ni ISO 8601 formatiga o'tkazish
      const startTimeISO = new Date(
        `1970-01-01T${data.startTime}:00.000Z`
      ).toISOString();

      // StartDate va EndDate ni ISO 8601 formatiga o'tkazish
      const startDateConverted = convertDateToISO(data.startDate);
      const endDateConverted = convertDateToISO(data.endDate);

      const startDateISO = new Date(
        `${startDateConverted}T00:00:00.000Z`
      ).toISOString();
      const endDateISO = new Date(
        `${endDateConverted}T23:59:59.999Z`
      ).toISOString();

      const updateData = {
        name: data.groupName,
        courseId: parseInt(data.courseId),
        roomId: parseInt(data.roomId),
        days: [...data.selectedDays].sort((a, b) => a - b),
        startTime: startTimeISO,
        startDate: startDateISO,
        endDate: endDateISO,
        teachers: data.selectedTeachers?.map((teacher) => teacher.id) || [],
        students: data.selectedStudents?.map((student) => student.id) || [],
      };

      await updateGroup({ id: groupId, body: updateData }).unwrap();

      toast.success("Guruh muvaffaqiyatli yangilandi");
      refetch();
      increment();
      handleClose();
    } catch (error: any) {
      console.error("Guruh yangilashda xato:", error);

      const message =
        error?.data?.message ||
        error?.message ||
        "Guruh yangilashda xatolik yuz berdi";

      toast.error(message);
      setErrorMessage(message);
    }
  };

  if (!open) return null;

  if (groupLoading || coursesLoading || roomsLoading) {
    return (
      <>
        {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}
        <div className="fixed top-0 right-0 h-screen w-[352px] bg-white shadow-2xl z-50 flex items-center justify-center">
          <Spinner />
        </div>
      </>
    );
  }

  if (!group) {
    return (
      <>
        {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}
        <div className="fixed top-0 right-0 h-screen w-[352px] bg-white shadow-2xl z-50 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto mb-2 text-red-500" size={48} />
            <p className="text-gray-600">Guruh topilmadi</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {open && <div onClick={handleClose} className="fixed inset-0 z-40" />}

      <div
        className={`fixed top-0 h-screen w-[352px] bg-white shadow-2xl z-50 transition-all duration-300 ease-out ${open ? "right-0" : "-right-[480px]"
          }`}>
        <div className="flex h-full flex-col">
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Guruhni tahrirlash
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {group?.name} guruhini yangilash
                </p>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {errorMessage && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle
                  className="text-red-500 flex-shrink-0 mt-0.5"
                  size={16}
                />
                <p className="text-sm text-red-700">{errorMessage}</p>
              </div>
            )}

            {/* Guruh nomi */}
            <div>
              <Label
                htmlFor="groupName"
                className="text-sm font-medium text-gray-700 block mb-2">
                Guruh nomi <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="groupName"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="groupName"
                    type="text"
                    placeholder="Frontend 2024"
                    className={errors.groupName ? "border-red-500" : ""}
                  />
                )}
              />
              {errors.groupName && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.groupName.message}
                </p>
              )}
            </div>

            {/* Kurs */}
            <div>
              <Label
                htmlFor="course"
                className="text-sm font-medium text-gray-700 block mb-2">
                Kurs <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="courseId"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="course"
                      className={`w-full ${errors.courseId ? "border-red-500" : ""
                        }`}>
                      <SelectValue placeholder="Kursni tanlang" />
                    </SelectTrigger>
                    <SelectContent>
                      {courses.length === 0 ? (
                        <div className="p-2 text-sm text-gray-500">
                          Kurslar topilmadi
                        </div>
                      ) : (
                        courses.map((course) => (
                          <SelectItem
                            key={course.id}
                            value={course.id.toString()}>
                            {course.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.courseId && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.courseId.message}
                </p>
              )}
            </div>

            {/* Xona */}
            <div>
              <Label
                htmlFor="room"
                className="text-sm font-medium text-gray-700 block mb-2">
                Xona <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="roomId"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="room"
                      className={`w-full ${errors.roomId ? "border-red-500" : ""
                        }`}>
                      <SelectValue placeholder="Xonani tanlang" />
                    </SelectTrigger>
                    <SelectContent>
                      {rooms.length === 0 ? (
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
                )}
              />
              {errors.roomId && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.roomId.message}
                </p>
              )}
            </div>

            {/* Dars kunlari */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-3">
                Dars kunlari <span className="text-red-500">*</span>
                {selectedDays.length > 0 && (
                  <span className="ml-2 text-purple-600 text-xs">
                    ({selectedDays.length} kun tanlandi)
                  </span>
                )}
              </Label>
              <div className="grid grid-cols-2 gap-2">
                {days.map((day) => (
                  <label
                    key={day.value}
                    className={`flex items-center gap-2 px-3 py-2.5 text-sm border rounded-lg cursor-pointer transition-all ${selectedDays.includes(day.value)
                      ? "border-purple-600 bg-purple-50 text-purple-700"
                      : "border-gray-200 hover:border-purple-300 hover:bg-purple-50"
                      } ${errors.selectedDays ? "border-red-500" : ""}`}>
                    <input
                      type="checkbox"
                      checked={selectedDays.includes(day.value)}
                      onChange={() => toggleDay(day.value)}
                      className="w-4 h-4 accent-purple-600 rounded"
                    />
                    <span>{day.label}</span>
                  </label>
                ))}
              </div>
              {errors.selectedDays && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.selectedDays.message}
                </p>
              )}
            </div>

            {/* Dars vaqti - 24 soatlik format */}
            <div>
              <Label
                htmlFor="startTime"
                className="text-sm font-medium text-gray-700 block mb-2">
                Dars vaqti <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="startTime"
                control={control}
                render={({ field }) => (
                  <div className="relative">
                    <Input
                      {...field}
                      id="startTime"
                      type="time"
                      step="300"
                      placeholder="09:00"
                      className={`pl-10 ${errors.startTime ? "border-red-500" : ""
                        }`}
                    />
                    <Clock
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
                    />
                  </div>
                )}
              />
              {errors.startTime && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.startTime.message}
                </p>
              )}
            </div>

            {/* Boshlanish sanasi - dd/mm/yyyy format */}
            <div>
              <Label
                htmlFor="startDate"
                className="text-sm font-medium text-gray-700 block mb-2">
                Boshlanish sanasi <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="startDate"
                control={control}
                render={({ field }) => {
                  const dateRef = useState<HTMLInputElement | null>(null);

                  // dd/mm/yyyy -> yyyy-mm-dd
                  const displayToValue = (display: string) => {
                    if (display && display.includes("/")) {
                      const [day, month, year] = display.split("/");
                      return `${year}-${month}-${day}`;
                    }
                    return display;
                  };

                  // yyyy-mm-dd -> dd/mm/yyyy
                  const valueToDisplay = (value: string) => {
                    if (value && value.includes("-")) {
                      const [year, month, day] = value.split("-");
                      return `${day}/${month}/${year}`;
                    }
                    return value;
                  };

                  return (
                    <div className="relative">
                      <Input
                        value={field.value}
                        onChange={(e) => {
                          let input = e.target.value.replace(/\D/g, "");
                          let formatted = "";

                          if (input.length > 0) {
                            formatted = input.slice(0, 2);
                            if (input.length >= 3) {
                              formatted += "/" + input.slice(2, 4);
                            }
                            if (input.length >= 5) {
                              formatted += "/" + input.slice(4, 8);
                            }
                          }

                          field.onChange(formatted);
                        }}
                        id="startDate"
                        type="text"
                        placeholder="dd/mm/yyyy"
                        maxLength={10}
                        className={`pl-10 pr-10 ${errors.startDate ? "border-red-500" : ""
                          }`}
                      />
                      <input
                        ref={(ref) => dateRef[1](ref)}
                        type="date"
                        value={displayToValue(field.value)}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value) {
                            field.onChange(valueToDisplay(value));
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        style={{ width: "40px", left: "auto", right: "0" }}
                      />
                      <Calendar
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                      />
                      <button
                        type="button"
                        onClick={() => dateRef[0]?.showPicker()}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700">
                        <Calendar size={16} />
                      </button>
                    </div>
                  );
                }}
              />
              {errors.startDate && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.startDate.message}
                </p>
              )}
            </div>

            {/* Tugash sanasi - dd/mm/yyyy format */}
            <div>
              <Label
                htmlFor="endDate"
                className="text-sm font-medium text-gray-700 block mb-2">
                Tugash sanasi <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="endDate"
                control={control}
                render={({ field }) => {
                  const dateRef = useState<HTMLInputElement | null>(null);

                  // dd/mm/yyyy -> yyyy-mm-dd
                  const displayToValue = (display: string) => {
                    if (display && display.includes("/")) {
                      const [day, month, year] = display.split("/");
                      return `${year}-${month}-${day}`;
                    }
                    return display;
                  };

                  // yyyy-mm-dd -> dd/mm/yyyy
                  const valueToDisplay = (value: string) => {
                    if (value && value.includes("-")) {
                      const [year, month, day] = value.split("-");
                      return `${day}/${month}/${year}`;
                    }
                    return value;
                  };

                  return (
                    <div className="relative">
                      <Input
                        value={field.value}
                        onChange={(e) => {
                          let input = e.target.value.replace(/\D/g, "");
                          let formatted = "";

                          if (input.length > 0) {
                            formatted = input.slice(0, 2);
                            if (input.length >= 3) {
                              formatted += "/" + input.slice(2, 4);
                            }
                            if (input.length >= 5) {
                              formatted += "/" + input.slice(4, 8);
                            }
                          }

                          field.onChange(formatted);
                        }}
                        id="endDate"
                        type="text"
                        placeholder="dd/mm/yyyy"
                        maxLength={10}
                        className={`pl-10 pr-10 ${errors.endDate ? "border-red-500" : ""
                          }`}
                      />
                      <input
                        ref={(ref) => dateRef[1](ref)}
                        type="date"
                        value={displayToValue(field.value)}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value) {
                            field.onChange(valueToDisplay(value));
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        style={{ width: "40px", left: "auto", right: "0" }}
                      />
                      <Calendar
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                      />
                      <button
                        type="button"
                        onClick={() => dateRef[0]?.showPicker()}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700">
                        <Calendar size={16} />
                      </button>
                    </div>
                  );
                }}
              />
              {errors.endDate && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.endDate.message}
                </p>
              )}
            </div>

            {/* O'qituvchilar */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-[20px]">
                O'qituvchilar
                {selectedTeachers.length > 0 && (
                  <span className="ml-2 text-purple-600 text-xs">
                    ({selectedTeachers.length} tanlandi)
                  </span>
                )}
              </Label>

              <UserInviteModal
                userType="teacher"
                selectedUsers={(users) => {
                  const newTeachers = users.filter(
                    (user) => !selectedTeachers.some((t) => t.id === user.id)
                  );
                  if (newTeachers.length > 0) {
                    setValue("selectedTeachers", [
                      ...selectedTeachers,
                      ...newTeachers,
                    ]);
                  }
                }}
              />

              {selectedTeachers?.length > 0 &&
                selectedTeachers.map((user: any) => (
                  <InvitedUsers
                    invitedUser={user}
                    key={user.id}
                    onRemove={handleRemoveTeacher}
                  />
                ))}
            </div>

            {/* Studentlar */}
            <div>
              <Label className="text-sm font-medium text-gray-700 block mb-[20px]">
                Studentlar
                {selectedStudents.length > 0 && (
                  <span className="ml-2 text-purple-600 text-xs">
                    ({selectedStudents.length} tanlandi)
                  </span>
                )}
              </Label>

              <UserInviteModal
                userType="student"
                selectedUsers={(users) => {
                  const newStudents = users.filter(
                    (user) => !selectedStudents.some((s) => s.id === user.id)
                  );
                  if (newStudents.length > 0) {
                    setValue("selectedStudents", [
                      ...selectedStudents,
                      ...newStudents,
                    ]);
                  }
                }}
              />

              {selectedStudents?.length > 0 &&
                selectedStudents.map((user: any) => (
                  <InvitedUsers
                    invitedUser={user}
                    key={user.id}
                    onRemove={handleRemoveStudent}
                  />
                ))}
            </div>
          </div>

          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <Button
              onClick={handleClose}
              variant="outline"
              className="px-5 py-2.5 text-sm font-medium">
              Bekor qilish
            </Button>
            <Button
              onClick={handleSubmit(onSubmit)}
              disabled={isUpdating}
              className="px-5 py-2.5 text-sm font-medium bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400">
              {isUpdating ? "Saqlanmoqda..." : "Yangilash"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
