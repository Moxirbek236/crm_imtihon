import { useToggleRoomStatusMutation } from "@/features/room/roomApi";
import { Alert } from "../../ui/Alert";
import { RefreshCw } from "lucide-react";

interface RoomRestoreProps {
  roomId: number;
  roomName?: string;
}

export default function RoomRestore({ roomId, roomName }: RoomRestoreProps) {
  const [toggleRoomStatus, { isLoading }] = useToggleRoomStatusMutation();

  const handleRestore = async () => {
    try {
      await toggleRoomStatus(roomId).unwrap();
      Alert("Xona muvaffaqiyatli tiklandi", "success");
    } catch (err) {
      console.error("Restore room error:", err);
      Alert("Xonani tiklashda xatolik yuz berdi", "error");
    }
  };

  return (
    <button
      onClick={handleRestore}
      disabled={isLoading}
      className={`text-blue-500 hover:text-blue-700 transition-colors ${
        isLoading ? "opacity-50 cursor-not-allowed" : ""
      }`}
      title="Tiklash"
    >
      <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
    </button>
  );
}
