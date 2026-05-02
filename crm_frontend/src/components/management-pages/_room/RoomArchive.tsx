import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useGetAllArchivedRoomsQuery } from "@/features/room/roomApi";
import Loading from "@/components/ui/Loading";
import EmptyData from "@/components/ui/EmptyData";

import RoomRestore from "./RoomRestore";
import RoomHardDelete from "./RoomHardDelete";

export default function RoomArchive() {
  const branchId = useSelector((state: RootState) => state.branch.branchId);

  const { data, isLoading, isError } = useGetAllArchivedRoomsQuery(branchId, {
    skip: !branchId,
  });

  const rooms = data?.data || [];

  if (isLoading) return <Loading />;
  if (isError || !rooms.length) return <EmptyData />;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
      {rooms.map((room) => (
        <div
          key={room.id}
          className="p-[20px] bg-[#F9FAFB] flex items-center justify-between rounded-[10px]"
        >
          <div>
            <span className="text-[14px] text-[#344054] font-[700] block">
              {room.name || `Xona ${room.id}`}
            </span>
            <span className="text-[14px] font-[400] text-[#475467] block">
              Sig'imi: {room.capacity || "-"}
            </span>
          </div>
          <div className="flex items-center gap-[15px]">
            <RoomRestore roomId={room.id} roomName={room.name} />
            <RoomHardDelete roomId={room.id} roomName={room.name} />
          </div>
        </div>
      ))}
    </div>
  );
}
