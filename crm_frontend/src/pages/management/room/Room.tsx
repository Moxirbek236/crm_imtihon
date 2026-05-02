import type { RootState } from "@/app/store";
import { useDispatch, useSelector } from "react-redux";
import { setBranchId } from "@/features/branchs/branchSlice";
import RoomArchive from "@/components/management-pages/_room/RoomArchive";
import { useEffect, useState } from "react";
import { useGetAllRoomsQuery } from "@/features/room/roomApi";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@radix-ui/react-tabs";
import { RefreshCw } from "lucide-react";
import Loading from "@/components/ui/Loading";
import RoomCreate from "@/components/management-pages/_room/RoomCreate";
import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import { useLocation } from "react-router-dom";
import RoomDelete from "@/components/management-pages/_room/RoomDelete";
import RoomEdit from "@/components/management-pages/_room/RoomEdit";

export default function Room() {
  const dispatch = useDispatch();
  const location = useLocation();
  const isActivePath = location.pathname.endsWith("/rooms");

  const branchId = useSelector((state: RootState) => state.branch.branchId);

  // 🔹 Filialga qarab xonalarni olish - faqat aktiv tabda
  const {
    data: roomsData,
    isLoading,
    isError,
    refetch: refetchRooms,
  } = useGetAllRoomsQuery(branchId, {
    skip: !branchId || !isActivePath,
  });

  const rooms = roomsData?.data || [];

  const [activeTab, setActiveTab] = useState<string>("active");

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  // Qayta yuklash funksiyasi
  const handleRefresh = () => {
    refetchRooms();
  };

  if (isLoading && !rooms.length) return <Loading />;

  return (
    <div className="bg-white rounded-[10px] p-[24px] shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-[18px]">
        <div className="flex items-center gap-3">
          <h2 className="text-[18px] text-[#101828] font-[600]">Xonalar</h2>
          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
            title="Qayta yuklash"
          >
            <RefreshCw size={16} />
          </button>
        </div>
        {branchId && activeTab !== "archive" && <RoomCreate />}
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <TabsList className="flex bg-[#F9FAFB] border border-[#EAECF0] rounded-[8px] w-full sm:w-fit p-[6px] mb-4 overflow-x-auto whitespace-nowrap scrollbar-hide">
          <TabsTrigger
            value="active"
            className="rounded-[6px] px-[12px] py-[8px] text-[#667085] font-[600] text-[14px] data-[state=active]:bg-white data-[state=active]:text-main data-[state=active]:shadow-sm transition-all"
          >
            Faol xonalar
          </TabsTrigger>
          <TabsTrigger
            value="archive"
            className="rounded-[6px] px-[12px] py-[8px] text-[#667085] font-[600] text-[14px] data-[state=active]:bg-white data-[state=active]:text-main data-[state=active]:shadow-sm transition-all"
          >
            Arxiv
          </TabsTrigger>
        </TabsList>

        <div className="mt-4">
          <TabsContent value="active">
            {isLoading ? (
              <div className="text-gray-400 text-center py-10 text-sm">
                Yuklanmoqda...
              </div>
            ) : rooms.length === 0 ? (
              <div className="text-gray-400 text-center py-10 text-sm">
                Xonalar topilmadi
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-[16px]">
                {rooms.map((room: any) => (
                  <div
                    key={room.id}
                    className="flex justify-between items-center w-full h-[84px] p-[20px] rounded-[10px] bg-[#F9FAFB] border border-[#EAECF0] transition-all"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-[#344054] font-nunito text-[14px] font-[700] leading-[20px]">
                        {room.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-[10px]">
                      <RoomEdit data={room} />
                      <RoomDelete id={room.id} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="archive">
            <RoomArchive branchId={branchId!} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
