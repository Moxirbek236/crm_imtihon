import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useGetSchoolTeacherClassesQuery } from "@/features/classes/classApi";
import { MoreVertical, Search, User, BookOpen, Home } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useGetSchoolTeacherMyClassesQuery, useGetTeacherSubjectsQuery } from "@/features/teacher/teacherApi";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface Subject {
  id: number;
  name: string;
  color: string;
}

interface ClassData {
  id: number;
  description: string;
  classNumber: number;
  classLatter: string;
  subjects: Subject[];
  studentCount: number;
}

interface Room {
  id: number;
  name: string;
}

interface FanlarClass {
  id: number;
  name: string;
  studentsCount: number;
  description: string;
  room: Room;
  subject: Subject;
  classTeacher: {
    id: number;
    fullname: string;
  };
}

interface FanlarTeacher {
  id: number;
  fullname: string;
  photo: string | null;
  phone: string;
}

interface FanlarResponse {
  success: boolean;
  data: {
    teacher: FanlarTeacher;
    classes: FanlarClass[];
  };
}

// Helper function to parse class string like "10C" into number and letter
const parseClassName = (
  className: string
): { classNumber: string; classLetter: string } => {
  if (!className) return { classNumber: "", classLetter: "" };

  // Remove any whitespace
  const trimmedName = className.trim();

  // Find where numbers end and letters begin
  const match = trimmedName.match(/^(\d+)(.*)$/);

  if (match) {
    const [, numbers, letters] = match;
    return {
      classNumber: numbers,
      classLetter: letters || "",
    };
  }

  // If no numbers found, return the whole string as classLetter
  return {
    classNumber: "",
    classLetter: trimmedName,
  };
};

// Skeleton loader for teacher classes table
function TeacherTableSkeleton() {
  const { t } = useTranslation();
  return (
    <div className="border rounded-lg bg-white overflow-hidden">
      <div className="bg-gray-50 border-b">
        <div className="grid grid-cols-12 gap-4 px-6 py-3 text-sm font-medium text-gray-600">
          <div className="col-span-3">{t("BizSchoolTeacher_Dashboard_Sinf")}</div>
          <div className="col-span-3">{t("BizSchoolTeacher_Dashboard_Fan nomi")}</div>
          <div className="col-span-2">{t("BizSchoolTeacher_Dashboard_Xona")}</div>
          <div className="col-span-2">{t("BizSchoolTeacher_Dashboard_O'quvchi soni")}</div>
          <div className="col-span-2">{t("BizSchoolTeacher_Dashboard_Sinf rahbari")}</div>
        </div>
      </div>
      <div className="divide-y">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="grid grid-cols-12 gap-4 px-6 py-3 animate-pulse">
            <div className="col-span-3"><div className="h-4 w-16 bg-gray-200 rounded" /></div>
            <div className="col-span-3"><div className="h-4 w-20 bg-gray-200 rounded" /></div>
            <div className="col-span-2"><div className="h-4 w-16 bg-gray-200 rounded" /></div>
            <div className="col-span-2"><div className="h-4 w-12 bg-gray-200 rounded" /></div>
            <div className="col-span-2"><div className="h-4 w-24 bg-gray-200 rounded" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ClassTableTeacher() {
  const { branchId, userId } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("fanlar");
  const { t } = useTranslation();

  // LAZY LOADING: Faqat aktiv tab uchun so'rov yuboriladi
  const { data: fanlarData, isLoading: fanlarLoading } =
    useGetTeacherSubjectsQuery(
      { branchId, teacherId: userId },
      { skip: !branchId || !userId || activeTab !== "fanlar" }
    );

  const { data: allClassesData, isLoading: allClassesLoading } =
    useGetSchoolTeacherClassesQuery(
      { branchId },
      { skip: !branchId || activeTab !== "sinf" }
    );

  // Parse data for Fanlar tab
  const fanlarResponse = fanlarData as FanlarResponse;
  const fanlarClasses = fanlarResponse?.data?.classes || [];

  // Parse data for Sinf rahbarligi tab
  const allClasses: ClassData[] = allClassesData?.data || [];

  // Current loading state based on active tab
  const isLoading = activeTab === "fanlar" ? fanlarLoading : allClassesLoading;

  // Handler for Fanlar tab - navigate to class details
  const handleFanlarClassClick = (cls: FanlarClass) => {
    const { classNumber, classLetter } = parseClassName(cls.name);
    navigate(
      `/classes/${cls.id}?classNumber=${classNumber}&classLetter=${classLetter}&subjectId=${cls.subject.id}`
    );
  };

  // Handler for Sinf rahbarligi tab - navigate to class details
  const handleAllClassClick = (cls: ClassData) => {
    navigate(
      `/classes/${cls.id}?classNumber=${cls.classNumber}&classLetter=${cls.classLatter}`
    );
  };

  return (
    <div className="my-4">
      {/* Tabs for Fanlar and Sinf rahbarligi */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="fanlar" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            <span>{t("BizSchoolTeacher_Dashboard_Fanlar")}</span>
            {fanlarClasses.length > 0 && (
              <span className="ml-1 bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">
                {fanlarClasses.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="sinf" className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <span>{t("BizSchoolTeacher_Dashboard_Sinf rahbarligi")}</span>
            {allClasses.length > 0 && (
              <span className="ml-1 bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">
                {allClasses.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Fanlar Tab Content */}
        <TabsContent value="fanlar" className="mt-4">
          {fanlarLoading ? (
            <TeacherTableSkeleton />
          ) : (
            <div className="border rounded-lg bg-white overflow-hidden flex flex-col h-full max-h-[600px]">
              <div className="overflow-y-auto custom-scrollbar flex-1">
                <div className="bg-gray-50 border-b sticky top-0 z-20 shadow-sm">
                  <div className="grid grid-cols-12 gap-4 px-6 py-3 text-sm font-medium text-gray-600">
                    <div className="col-span-3">{t("BizSchoolTeacher_Dashboard_Sinf")}</div>
                    <div className="col-span-3">{t("BizSchoolTeacher_Dashboard_Fan nomi")}</div>
                    <div className="col-span-2">{t("BizSchoolTeacher_Dashboard_Xona")}</div>
                    <div className="col-span-2 max-[700px]:hidden">{t("BizSchoolTeacher_Dashboard_O'quvchi soni")}</div>
                    <div className="col-span-2">{t("BizSchoolTeacher_Dashboard_Sinf rahbari")}</div>
                  </div>
                </div>

                <div className="divide-y">
                  {fanlarClasses.length > 0 ? (
                    fanlarClasses.map((cls) => {

                      return (
                        <div
                          key={cls.id}
                          className="grid grid-cols-12 gap-4 px-6 py-3 hover:bg-gray-50 transition-colors cursor-pointer items-center group"
                          onClick={() => handleFanlarClassClick(cls)}
                        >
                          <div className="col-span-3">
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-gray-900">{cls.name}</span>
                              <span className="text-xs text-gray-500">
                                {cls.description}
                              </span>
                            </div>
                          </div>
                          <div className="col-span-3">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cls.subject.color }} />
                              <span className="text-sm font-medium" style={{ color: cls.subject.color }}>
                                {cls.subject.name}
                              </span>
                            </div>
                          </div>
                          <div className="col-span-2">
                            <div className="flex items-center gap-2 text-sm text-gray-900 max-[750px]:hidden">
                              <Home className="w-4 h-4 text-gray-400" /> {cls.room?.name || t("BizSchoolTeacher_Dashboard_Xona yo'q")}
                            </div>
                          </div>
                          <div className="col-span-2 text-sm text-gray-900 max-[750px]:hidden">
                            {cls.studentsCount} {t("BizSchoolTeacher_Dashboard_ta")}
                          </div>
                          <div className="col-span-2 text-sm text-gray-900 truncate">
                            {cls.classTeacher?.fullname || t("BizSchoolTeacher_Dashboard_Mavjud emas")}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-12 text-center text-gray-500">{t("BizSchoolTeacher_Dashboard_Ma'lumot topilmadi")}</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </TabsContent>

        {/* Sinf rahbarligi Tab Content */}
        <TabsContent value="sinf" className="mt-4">
          {allClassesLoading ? (
            <TeacherTableSkeleton />
          ) : (
            <div className="flex-1 overflow-hidden">
              <div className="w-full rounded-lg border bg-white overflow-hidden">
                <div className="overflow-y-auto max-h-[calc(100vh-300px)]">
                  <div className="bg-gray-50 border-b sticky top-0 z-10 shadow-sm">
                    <div className="grid grid-cols-12 gap-4 px-6 py-3 text-sm font-medium text-gray-600">
                      <div className="col-span-2">{t("BizSchoolTeacher_Dashboard_Sinf")}</div>
                      <div className="col-span-5">{t("BizSchoolTeacher_Dashboard_Fanlar")}</div>
                      <div className="col-span-3">{t("BizSchoolTeacher_Dashboard_Talabalar")}</div>
                      <div className="col-span-2"></div>
                    </div>
                  </div>

                  {/* Table Body */}
                  <div className="divide-y">
                    {allClasses.length > 0 ? (
                      allClasses.map((cls) => (
                        <div
                          key={cls.id}
                          className="grid grid-cols-12 gap-4 px-6 py-3 hover:bg-gray-50 transition-colors cursor-pointer items-center group"
                          onClick={() => handleAllClassClick(cls)}>
                          {/* Class Info */}
                          <div className="col-span-2">
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-gray-900">
                                {cls.classNumber}
                                {cls.classLatter}
                              </span>
                              <span className="text-xs text-gray-500">
                                {cls.description}
                              </span>
                            </div>
                          </div>

                          {/* Subjects */}
                          <div className="col-span-5">
                            <div className="flex flex-wrap gap-2">
                              {cls.subjects && cls.subjects.length > 0 ? (
                                cls.subjects.map((subject) => (
                                  <span
                                    key={subject.id}
                                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium"
                                    style={{
                                      backgroundColor: `${subject.color}20`,
                                      color: subject.color,
                                    }}>
                                    {subject.name}
                                  </span>
                                ))
                              ) : (
                                <span className="text-sm text-gray-400">
                                  {t("BizSchoolTeacher_Dashboard_Fanlar mavjud emas")}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Student Count */}
                          <div className="col-span-3">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-900">
                                {cls.studentCount || 0} {t("BizSchoolTeacher_Dashboard_ta")} {t("BizSchoolTeacher_Dashboard_Talabalar")}
                              </span>
                            </div>
                          </div>

                          {/* Actions Menu */}
                          <div className="col-span-2 flex items-center justify-end">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                asChild
                                onClick={(e) => e.stopPropagation()}>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <MoreVertical className="h-4 w-4 text-gray-400" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAllClassClick(cls);
                                  }}>
                                  {t("BizSchoolTeacher_Dashboard_Ko'rish")}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                  }}>
                                  {t("BizSchoolTeacher_Dashboard_Tahrirlash")}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-red-600"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                  }}>
                                  {t("BizSchoolTeacher_Dashboard_O'chirish")}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-12 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                            <Search className="w-8 h-8 text-gray-400" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-medium text-gray-900">
                              {t("BizSchoolTeacher_Dashboard_Sinflar topilmadi")}
                            </p>
                            <p className="text-sm text-gray-500">
                              {t("BizSchoolTeacher_Dashboard_Hozircha sinflar mavjud emas")}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
