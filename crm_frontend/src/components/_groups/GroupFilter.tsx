import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Calendar, Search, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useGetAllCoursesQuery } from "@/features/courses/courseApi";
import { useGetAllTeachersQuery } from "@/features/teacher/teacherApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useAuth } from "@/contexts/AuthContext";

interface GroupFilterProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function GroupFilter({ open, setOpen }: GroupFilterProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { role, branchId: userBranchId } = useAuth();
  const selectedBranchId = useSelector((state: RootState) => state.branch.branchId);
  const activeBranchId = role === "TEACHER" ? userBranchId : selectedBranchId;

  // Local state for filter form, initialized from URL
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "ACTIVE");
  const [selectedDays, setSelectedDays] = useState<string[]>(
    searchParams.get("days") ? searchParams.get("days")!.split(",") : []
  );
  const [startDate, setStartDate] = useState(searchParams.get("startDate") || "");
  const [endDate, setEndDate] = useState(searchParams.get("endDate") || "");
  const [todayFilter, setTodayFilter] = useState<boolean>(searchParams.get("today") === "true");
  const [lessonType, setLessonType] = useState(searchParams.get("lessonType") || "");

  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(searchParams.get("teacherId") || "");
  const [selectedCourseId, setSelectedCourseId] = useState<string>(searchParams.get("courseId") || "");

  const [teacherSearch, setTeacherSearch] = useState("");
  const [courseSearch, setCourseSearch] = useState("");
  const [showMoreTeachers, setShowMoreTeachers] = useState(false);
  const [showMoreCourses, setShowMoreCourses] = useState(false);

  // Fetch filters data from APIs
  const { data: coursesData } = useGetAllCoursesQuery(activeBranchId, { skip: !activeBranchId });
  const { data: teachersData } = useGetAllTeachersQuery({ branchId: activeBranchId, limit: 1000 }, { skip: !activeBranchId });

  const rawCourses = coursesData?.data || [];
  const rawTeachers = teachersData?.data || [];

  const days = [
    { label: "Dushanba", value: "1" },
    { label: "Seshanba", value: "2" },
    { label: "Chorshanba", value: "3" },
    { label: "Payshanba", value: "4" },
    { label: "Juma", value: "5" },
    { label: "Shanba", value: "6" },
    { label: "Yakshanba", value: "7" },
  ];

  // Sync state to URL if it changes outside
  useEffect(() => {
    if (open) {
      setStatusFilter(searchParams.get("status") || "ACTIVE");
      setSelectedDays(searchParams.get("days") ? searchParams.get("days")!.split(",") : []);
      setStartDate(searchParams.get("startDate") || "");
      setEndDate(searchParams.get("endDate") || "");
      setTodayFilter(searchParams.get("today") === "true");
      setLessonType(searchParams.get("lessonType") || "");
      setSelectedTeacherId(searchParams.get("teacherId") || "");
      setSelectedCourseId(searchParams.get("courseId") || "");
    }
  }, [open, searchParams]);

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day]
    );
  };

  const filteredTeachers = rawTeachers.filter((t: any) =>
    t.fullname.toLowerCase().includes(teacherSearch.toLowerCase())
  );

  const filteredCourses = rawCourses.filter((c: any) =>
    c.name.toLowerCase().includes(courseSearch.toLowerCase())
  );

  const visibleTeachers = showMoreTeachers ? filteredTeachers : filteredTeachers.slice(0, 5);
  const visibleCourses = showMoreCourses ? filteredCourses : filteredCourses.slice(0, 5);

  const handleReset = () => {
    setStatusFilter("ACTIVE");
    setSelectedDays([]);
    setStartDate("");
    setEndDate("");
    setTodayFilter(false);
    setLessonType("");
    setSelectedTeacherId("");
    setSelectedCourseId("");

    // reset url search params also
    setSearchParams(prev => {
      prev.set("status", "ACTIVE");
      prev.delete("days");
      prev.delete("startDate");
      prev.delete("endDate");
      prev.delete("today");
      prev.delete("lessonType");
      prev.delete("teacherId");
      prev.delete("courseId");
      prev.set("page", "1");
      return prev;
    });
    setOpen(false);
  };

  const handleApply = () => {
    setSearchParams(prev => {
      if (statusFilter && statusFilter !== "ALL") prev.set("status", statusFilter);
      else prev.delete("status");

      if (selectedDays.length > 0) prev.set("days", selectedDays.join(","));
      else prev.delete("days");

      if (startDate) prev.set("startDate", startDate);
      else prev.delete("startDate");

      if (endDate) prev.set("endDate", endDate);
      else prev.delete("endDate");

      if (todayFilter) prev.set("today", "true");
      else prev.delete("today");

      if (lessonType) prev.set("lessonType", lessonType);
      else prev.delete("lessonType");

      if (selectedTeacherId) prev.set("teacherId", selectedTeacherId);
      else prev.delete("teacherId");

      if (selectedCourseId) prev.set("courseId", selectedCourseId);
      else prev.delete("courseId");

      prev.set("page", "1"); // Reset pagination

      return prev;
    });

    setOpen(false);
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={() => setOpen(false)}
        />
      )}

      <div
        className={`fixed top-0 h-screen w-full sm:w-[400px] bg-white z-50 transition-all duration-300 ease-out shadow-[-4px_0_15px_rgba(0,0,0,0.2)] ${open ? "right-0" : "-right-[100%] sm:-right-[450px]"
          }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-6 py-5 border-b">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Filtrlar</h2>
              <p className="text-sm text-gray-500">
                Jadval ma'lumotlarini filtrlash.
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-2 text-gray-400 rounded-full hover:text-gray-700 hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 px-6 py-5 overflow-y-auto space-y-6">
            <div>
              <label className="block mb-3 text-sm font-medium text-gray-700">
                Guruh Holati tanlash
              </label>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    value="ACTIVE"
                    checked={statusFilter === "ACTIVE"}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-4 h-4 text-purple-600"
                  />
                  <span className="text-gray-700">Faol</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    value="FREEZ"
                    checked={statusFilter === "FREEZ"}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-4 h-4 text-purple-600"
                  />
                  <span className="text-gray-700">Muzlatilgan</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block mb-3 text-sm font-medium text-gray-700">
                Dars kunlari
              </label>
              <div className="grid grid-cols-2 gap-3">
                {days.map((day) => (
                  <label
                    key={day.value}
                    className={`flex items-center gap-3 px-4 py-3 text-sm border rounded-lg cursor-pointer transition-all ${selectedDays.includes(day.value)
                      ? "border-purple-600 bg-purple-50"
                      : "border-gray-200 hover:border-purple-500 hover:bg-purple-50"
                      }`}
                  >
                    <Checkbox
                      checked={selectedDays.includes(day.value)}
                      onCheckedChange={() => toggleDay(day.value)}
                      className="data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600 data-[state=checked]:text-white"
                    />
                    <span className="text-gray-700">{day.label}</span>
                  </label>
                ))}
              </div>
              <div className="mt-4 flex gap-4 border-t pt-4 border-gray-100">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox
                    checked={todayFilter}
                    onCheckedChange={(checked) => setTodayFilter(checked === true)}
                  />
                  <span className="text-gray-700 font-medium">Bugungi darslar</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Boshlanish sanasi
                </label>
                <div className="relative">
                  <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="pl-10" />
                  <Calendar className="absolute text-gray-500 left-3 top-[18px] -translate-y-1/2" size={16} />
                </div>
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Tugash sanasi
                </label>
                <div className="relative">
                  <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="pl-10" />
                  <Calendar className="absolute text-gray-500 left-3 top-[18px] -translate-y-1/2" size={16} />
                </div>
              </div>
            </div>

            <div>
              <label className="block mb-3 text-sm font-medium text-gray-700">
                Dars turi (Juft / Toq)
              </label>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="radio"
                    name="lessonType"
                    value=""
                    checked={lessonType === ""}
                    onChange={(e) => setLessonType(e.target.value)}
                    className="w-4 h-4 text-purple-600"
                  />
                  <span className="text-gray-700">Barchasi</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="radio"
                    name="lessonType"
                    value="ODD"
                    checked={lessonType === "ODD"}
                    onChange={(e) => setLessonType(e.target.value)}
                    className="w-4 h-4 text-purple-600"
                  />
                  <span className="text-gray-700">Toq kunlari</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="radio"
                    name="lessonType"
                    value="EVEN"
                    checked={lessonType === "EVEN"}
                    onChange={(e) => setLessonType(e.target.value)}
                    className="w-4 h-4 text-purple-600"
                  />
                  <span className="text-gray-700">Juft kunlari</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                O'qituvchi
              </label>
              <div className="relative mb-3">
                <Input
                  placeholder="Qidirish"
                  className="pl-10"
                  value={teacherSearch}
                  onChange={(e) => setTeacherSearch(e.target.value)}
                />
                <Search
                  className="absolute text-gray-500 left-3 top-[18px] -translate-y-1/2"
                  size={16}
                />
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                <label className="flex items-center gap-3 text-sm cursor-pointer py-1 hover:bg-gray-50 -mx-2 px-2 rounded">
                  <input
                    type="radio"
                    name="teacherSelect"
                    className="w-4 h-4 border-gray-300 text-purple-600"
                    checked={selectedTeacherId === ""}
                    onChange={() => setSelectedTeacherId("")}
                  />
                  <span className="text-gray-700">Barchasi</span>
                </label>
                {visibleTeachers.map((teacher: any) => (
                  <label
                    key={teacher.id}
                    className="flex items-center gap-3 text-sm cursor-pointer py-1 hover:bg-gray-50 -mx-2 px-2 rounded"
                  >
                    <input
                      type="radio"
                      name="teacherSelect"
                      className="w-4 h-4 border-gray-300 text-purple-600 focus:ring-2 focus:ring-purple-500"
                      checked={selectedTeacherId === teacher.id.toString()}
                      onChange={() => setSelectedTeacherId(teacher.id.toString())}
                    />
                    <span className="text-gray-700">{teacher.fullname}</span>
                  </label>
                ))}
                {filteredTeachers.length === 0 && (
                  <p className="text-sm italic text-gray-500">
                    Hech narsa topilmadi
                  </p>
                )}
              </div>

              {filteredTeachers.length > 5 && (
                <button
                  onClick={() => setShowMoreTeachers(!showMoreTeachers)}
                  className="mt-2 text-sm font-medium text-purple-600 hover:text-purple-800"
                >
                  {showMoreTeachers
                    ? "Kamroq ko'rsatish"
                    : `Yana ${filteredTeachers.length - 5} ta ko'rsatish`}
                </button>
              )}
            </div>

            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Kurslar
              </label>
              <div className="relative mb-3">
                <Input
                  placeholder="Qidirish"
                  className="pl-10"
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                />
                <Search
                  className="absolute text-gray-500 left-3 top-[18px] -translate-y-1/2"
                  size={16}
                />
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                <label className="flex items-center gap-3 text-sm cursor-pointer py-1 hover:bg-gray-50 -mx-2 px-2 rounded">
                  <input
                    type="radio"
                    name="courseSelect"
                    className="w-4 h-4 border-gray-300 text-purple-600"
                    checked={selectedCourseId === ""}
                    onChange={() => setSelectedCourseId("")}
                  />
                  <span className="text-gray-700">Barchasi</span>
                </label>
                {visibleCourses.map((course: any) => (
                  <label
                    key={course.id}
                    className="flex items-center gap-3 text-sm cursor-pointer py-1 hover:bg-gray-50 -mx-2 px-2 rounded"
                  >
                    <input
                      type="radio"
                      name="courseSelect"
                      className="w-4 h-4 border-gray-300 text-purple-600 focus:ring-2 focus:ring-purple-500"
                      checked={selectedCourseId === course.id.toString()}
                      onChange={() => setSelectedCourseId(course.id.toString())}
                    />
                    <span className="text-gray-700">{course.name}</span>
                  </label>
                ))}
                {filteredCourses.length === 0 && (
                  <p className="text-sm italic text-gray-500">
                    Hech narsa topilmadi
                  </p>
                )}
              </div>

              {filteredCourses.length > 5 && (
                <button
                  onClick={() => setShowMoreCourses(!showMoreCourses)}
                  className="mt-2 text-sm font-medium text-purple-600 hover:text-purple-800"
                >
                  {showMoreCourses
                    ? "Kamroq ko'rsatish"
                    : `Yana ${filteredCourses.length - 5} ta ko'rsatish`}
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center justify-end px-6 py-4 border-t bg-white gap-3">
            <Button
              variant="outline"
              onClick={handleReset}
              className="px-5 py-2.5 text-sm font-medium text-gray-700 border-gray-300 hover:bg-gray-50"
            >
              Tozalash
            </Button>
            <Button
              onClick={handleApply}
              className="px-5 py-2.5 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 flex-1 sm:flex-none"
            >
              Qo'llash
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}