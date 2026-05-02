import { useState, useRef } from "react";
import type { TeacherGroups } from "@/features/teacher/teacher.types";
import { useParams } from "react-router-dom";
import TeacherCoinTab from "@/components/_teachers/TeacherCoinTab";
import TeacherClasses from "./TeacherClasses";
import { useAuth } from "@/contexts/AuthContext";
import { useGetTeacherSubjectsQuery } from "@/features/teacher/teacherApi";
import { RefreshCw } from "lucide-react";
import TeacherPersonalSchedule from "./TeacherPersonalSchedule";

interface TeacherViewProps {
  groups: TeacherGroups[];
}

type TabKey = "sinflar" | "coin" | "schedule";

const TABS: { key: TabKey; label: string }[] = [
  { key: "sinflar", label: "Sinflar" },
  { key: "coin", label: "Coin" },
  { key: "schedule", label: "Dars Jadvali" },
];

export default function TeacherViewSchl({ groups }: TeacherViewProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("sinflar");
  const loadedTabs = useRef<Set<string>>(new Set(["sinflar"]));
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { branchId } = useAuth();
  const { teacherId } = useParams();

  const { data, isLoading, isError, refetch } = useGetTeacherSubjectsQuery(
    { branchId, teacherId: Number(teacherId) },
    { skip: !teacherId || !branchId },
  );

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    loadedTabs.current.add(tab);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    if (activeTab === "sinflar") refetch();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <div className="w-full">
      {/* Tab Navigation */}
      <div className="flex items-center justify-between border-b border-[#EAECF0] pt-6 px-1">
        <div className="flex items-center gap-6">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`cursor-pointer text-sm font-semibold leading-5 pb-3 border-b-2 transition-colors ${
                activeTab === tab.key
                  ? "text-[#6941C6] border-[#7F56D9]"
                  : "text-[#667085] border-transparent"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "sinflar" && (
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50"
            title="Yangilash"
          >
            <RefreshCw
              className={`h-4 w-4 text-gray-500 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </button>
        )}
      </div>

      {/* Tab Content */}
      <div className="py-6">
        {activeTab === "sinflar" && (
          <TeacherClasses classes={data?.data?.classes} branchId={branchId} />
        )}

        {activeTab === "coin" && loadedTabs.current.has("coin") && (
          <TeacherCoinTab teacherId={teacherId ?? ""} />
        )}

        {activeTab === "schedule" && loadedTabs.current.has("schedule") && (
          <TeacherPersonalSchedule
            branchId={Number(branchId)}
            teacherId={Number(teacherId)}
          />
        )}
      </div>
    </div>
  );
}
