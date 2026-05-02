import GainedCoin from "./GainedCoin";
import LostCoin from "./LostCoin";
import { useAuth } from "@/contexts/AuthContext";
import { useState, useRef } from "react";
import { RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function TeacherAppCoinHistory() {
  const [activeTab, setActiveTab] = useState("berilgan");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { user } = useAuth();
  const { t } = useTranslation();

  const loadedTabs = useRef<Set<string>>(new Set(["berilgan"]));

  const teacherId = Number(user.id);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    loadedTabs.current.add(tab);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setRefreshTrigger((prev) => prev + 1);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <div>
      <div className="col-span-9 bg-white px-3 sm:px-6 py-4 sm:py-6 rounded-lg w-full">
        <div className="flex items-center justify-between border-b border-gray-200 mb-[10px]">
          <div className="flex">
            {["berilgan", "ayrilgan"].map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`py-3 sm:py-4 px-2 sm:px-4 text-xs sm:text-sm font-medium whitespace-nowrap ${activeTab === tab
                  ? "text-indigo-600 border-b-2 border-indigo-600"
                  : "text-gray-500"
                  }`}>
                {tab === "berilgan" ? t("CenterTeacher_Dashboard_Olingan coinlar") : t("CenterTeacher_Dashboard_Ayrilgan coinlar")}
              </button>
            ))}
          </div>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50"
            title={t("CenterTeacher_Dashboard_Yangilash")}
          >
            <RefreshCw
              className={`h-4 w-4 text-gray-500 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="overflow-x-auto">
            {activeTab === "berilgan" && loadedTabs.current.has("berilgan") && (
              <GainedCoin
                type="TEACHER"
                userId={teacherId}
                refreshTrigger={refreshTrigger}
              />
            )}

            {activeTab === "ayrilgan" && loadedTabs.current.has("ayrilgan") && (
              <LostCoin
                type="TEACHER"
                userId={teacherId}
                refreshTrigger={refreshTrigger}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
