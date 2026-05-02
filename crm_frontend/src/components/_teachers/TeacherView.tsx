import { useState, useRef } from "react";
import TeacherCoinTab from "./TeacherCoinTab";
import { ChevronUp } from "lucide-react";
import GroupTeachers from "./GroupTeachers";
import type { TeacherGroups } from "@/features/teacher/teacher.types";
import { Link, useParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "react-i18next";

interface TeacherViewProps {
  groups: TeacherGroups[];
}

export default function TeacherView({ groups }: TeacherViewProps) {
  const { t } = useTranslation();
  const [expandedGroup, setExpandedGroup] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>("guruhlar");

  // Qaysi tablar yuklangan - faqat bir marta yuklansin
  const loadedTabs = useRef<Set<string>>(new Set(["guruhlar"]));

  const { teacherId } = useParams();

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    loadedTabs.current.add(value);
  };

  return (
    <Tabs
      value={activeTab}
      onValueChange={handleTabChange}
      className="w-full mt-0"
    >
      <TabsList className="flex w-fit items-center gap-0.5 bg-white border border-gray-200 rounded-md p-1 shadow-xs h-auto">
        <TabsTrigger
          value="guruhlar"
          className="px-4 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 data-[state=active]:shadow-sm text-gray-500 hover:text-gray-700"
        >
          {t("TeacherViewGroups")}
        </TabsTrigger>
        <TabsTrigger
          value="coin"
          className="px-4 py-1 h-8 text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap data-[state=active]:bg-gray-100 data-[state=active]:text-gray-900 data-[state=active]:shadow-sm text-gray-500 hover:text-gray-700"
        >
          {t("TeacherViewCoins")}
        </TabsTrigger>
      </TabsList>

      <div className="mt-1">
        <TabsContent value="guruhlar" className="m-0 focus-visible:ring-0">
          <div className="space-y-6">
            {groups && groups.length > 0 ? (
              <div className="space-y-4">
                {groups.map((group) => (
                  <div
                    key={group.id}
                    className="bg-white shadow-xs rounded-xl border border-gray-200 overflow-hidden"
                  >
                    <div
                      onClick={() =>
                        setExpandedGroup(
                          expandedGroup === group.id ? null : group.id,
                        )
                      }
                      className="flex items-center justify-between px-6 py-5 cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <h2 className="text-lg font-bold text-gray-900">
                          {group.name}
                        </h2>

                        <span className="flex items-center px-2.5 py-0.5 rounded-md border border-gray-200 bg-gray-50 text-gray-600 text-xs font-semibold">
                          {group.studentCount} {t("TeacherViewO'quvchi")}
                        </span>

                        <Link
                          to={`/groups/${group.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center px-2.5 py-0.5 rounded-md border border-gray-200 bg-white text-main text-xs font-semibold hover:bg-main/5 transition-colors"
                        >
                          {t("TeacherViewGroup")}
                        </Link>
                      </div>

                      <button className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                        {expandedGroup === group.id ? (
                          <ChevronUp className="w-5 h-5 text-gray-600" />
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                          >
                            <path
                              d="M5 7.5L10 12.5L15 7.5"
                              stroke="#475467"
                              strokeWidth="1.66667"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </button>
                    </div>

                    {expandedGroup === group.id && (
                      <div className="border-t border-gray-100">
                        <GroupTeachers groupId={group.id} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl p-8 border border-gray-200 text-center">
                <p className="text-gray-500 text-sm italic">
                  {t("TeacherViewNoGroups")}
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="coin" className="m-0 focus-visible:ring-0">
          {loadedTabs.current.has("coin") && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <TeacherCoinTab teacherId={teacherId ?? ""} />
            </div>
          )}
        </TabsContent>
      </div>
    </Tabs>
  );
}
