import { BASE_URL_FILE } from "@/lib/constants";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface InvitedUserProps {
  invitedUser: {
    id: string;
    fullname: string;
    email?: string;
    phone?: string;
    photo?: string | null;
  };
  onRemove: (id: string) => void; // ✅ yangi props
}

export default function InvitedUsers({
  invitedUser,
  onRemove,
}: InvitedUserProps) {
  return (
    <div className="flex justify-between items-center mb-[12px]">
      <label className="flex items-center gap-3 cursor-pointer transition-all flex-1 max-w-[300px] overflow-x-hidden">
        <Avatar className="">
          <AvatarImage
            src={BASE_URL_FILE + invitedUser?.photo}
            alt={invitedUser?.fullname}
            className="object-cover"
          />
          <AvatarFallback>
            {invitedUser?.fullname?.[0]?.toUpperCase() ?? "?"}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-900">
            {invitedUser.fullname.slice(0, 27)}
          </p>
          <p className="text-sm font-medium text-[#475467] truncate">
            {invitedUser?.email || invitedUser?.phone || "No contact info"}
          </p>
        </div>
      </label>
      <button
        onClick={() => onRemove(invitedUser.id)} // ✅ bosilganda chaqiriladi
        className="text-red-500 text-sm hover:underline"
      >
        Remove
      </button>
    </div>
  );
}
