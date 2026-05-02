import { useState, useRef } from "react";
import TeacherCoinHistory from "./TeacherCoinHistory";
import GivenCoin from "./GivenCoin";
import ReceivedCoin from "./ReceivedCoin";
import TeacherCoinSummary from "./TeacherCoinSummary";
import { RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function TeacherCoinTab({
  teacherId,
}: {
  teacherId: number | string;
}) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("berilgan");
  // Refresh triggers - har safar coin qo'shilganda bu o'zgaradi
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Qaysi tablar yuklangan - faqat bir marta yuklansin
  const loadedTabs = useRef<Set<string>>(new Set(["berilgan"]));

  // Har bir tab uchun alohida refresh trigger
  const [tabRefreshTriggers, setTabRefreshTriggers] = useState({
    berilgan: 0,
    tushgan: 0,
    xarid: 0,
  });

  // Hozirgi tab yuklanayotganmi
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleCoinSuccess = () => {
    // Refresh trigger-ni yangilash - barcha child komponentlar yangilanadi
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    // Tabni yuklangan deb belgilash
    loadedTabs.current.add(tab);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTabRefreshTriggers((prev) => ({
      ...prev,
      [activeTab]: prev[activeTab as keyof typeof prev] + 1,
    }));
    // Animatsiya uchun kichik delay
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* SUMMARY AT TOP */}
      <TeacherCoinSummary
        teacherId={Number(teacherId)}
        onCoinSuccess={handleCoinSuccess}
        refreshTrigger={refreshTrigger}
      />

      {/* TABS & TABLES */}
      <div className="w-full bg-white px-4 lg:px-6 py-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between border-b border-gray-200 mb-4 overflow-x-auto scrollbar-hide">
          <div className="flex flex-nowrap min-w-max">
            {["berilgan", "tushgan", "xarid"].map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`py-3 px-4 text-sm font-semibold transition-all duration-200 relative ${
                  activeTab === tab
                    ? "text-main"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab === "berilgan"
                  ? t("TeacherCoinTabBerilgan")
                  : tab === "tushgan"
                    ? t("TeacherCoinTabTushgan")
                    : t("TeacherCoinTabXarid")}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-main rounded-t-full" />
                )}
              </button>
            ))}
          </div>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            title="Yangilash"
          >
            <RefreshCw
              className={`h-4 w-4 text-gray-500 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        <div className="overflow-x-auto">
          {activeTab === "berilgan" && (
            <GivenCoin
              teacherId={teacherId}
              refreshTrigger={refreshTrigger + tabRefreshTriggers.berilgan}
            />
          )}

          {activeTab === "tushgan" && loadedTabs.current.has("tushgan") && (
            <ReceivedCoin
              teacherId={Number(teacherId)}
              refreshTrigger={refreshTrigger + tabRefreshTriggers.tushgan}
            />
          )}

          {activeTab === "xarid" && loadedTabs.current.has("xarid") && (
            <TeacherCoinHistory
              teacherId={Number(teacherId)}
              refreshTrigger={refreshTrigger + tabRefreshTriggers.xarid}
            />
          )}
        </div>
      </div>
    </div>
  );
}
