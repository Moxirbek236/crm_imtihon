import { useState, useEffect } from "react";
import { Plus, Search } from "lucide-react";
import { BASE_URL_FILE } from "@/lib/constants";
import { Alert } from "../ui/Alert";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useUsersByType } from "@/lib/hooks/useUserType";

type UserProps = {
  id: string;
  fullname: string;
  email: string;
  photo?: string | null;
  phone?: string;
  gender?: string;
};

type Props = {
  userType: "student" | "teacher";
  selectedUsers: (users: UserProps[]) => void;
};

export default function UserInviteModal({ userType, selectedUsers }: Props) {
  const user = useSelector((state: RootState) => state.user.profile);
  const branchId = useSelector((state: RootState) => state.branch.branchId);

  const [selectedUsersList, setSelectedUsersList] = useState<UserProps[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Only enable query if search length >= 4
  const isQueryEnabled = isOpen && debouncedSearch.length >= 4;

  const { data, isLoading, error } = useUsersByType(
    userType,
    user.status,
    branchId,
    isQueryEnabled,
    debouncedSearch,
    1 // page 1 default
  );

  const list = Array.isArray(data?.data) ? data.data : [];

  const toggleUserSelection = (user: UserProps) => {
    setSelectedUsersList((prev) => {
      const exists = prev.find((u) => u.id === user.id);
      if (exists) {
        return prev.filter((u) => u.id !== user.id);
      } else {
        return [...prev, user];
      }
    });
  };

  const handleInvite = async () => {
    if (selectedUsersList.length === 0)
      return Alert("Foydalanuvchi tanlanmagan", "warning");

    try {
      const formattedUsers = selectedUsersList.map((u) => ({
        id: u.id,
        fullname: u.fullname,
        email: u?.email,
        phone: u?.phone,
        photo: u.photo || null,
      }));

      selectedUsers(formattedUsers);

      toast.success("Muvaffaqiyatli qo‘shildi");
      setSelectedUsersList([]);
      setSearch("");
      setDebouncedSearch("");
    } catch (err) {
      console.error(err);
      toast.error("Xatolik yuz berdi");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="text-main text-sm flex mb-2 items-center hover:cursor-pointer gap-[6px] font-[600]">
          <Plus color="#6941C6" size={16} />
          Qo‘shish
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>
            {userType === "student"
              ? "O‘quvchi qo‘shish"
              : "O‘qituvchi qo‘shish"}
          </DialogTitle>
          <DialogDescription>
            Guruhga {userType === "student" ? "o‘quvchilarni" : "o‘qituvchilarni"}{" "}
            tanlab qo‘shing.
          </DialogDescription>
        </DialogHeader>

        <div className="relative mb-3">
          <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Foydalanuvchi qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {search.length > 0 && search.length < 4 && (
          <p className="text-xs text-amber-600 mb-2 px-1">
            Kamida 4 ta harf yozing...
          </p>
        )}

        <div className="max-h-[260px] overflow-y-auto border rounded-md">
          {isLoading ? (
            <p className="text-center text-gray-400 py-3 text-sm">
              Yuklanmoqda...
            </p>
          ) : error ? (
            <p className="text-center text-red-500 py-3 text-sm">
              Xatolik yuz berdi
            </p>
          ) : !isQueryEnabled && search.length < 4 ? (
            <p className="text-center text-gray-400 py-3 text-sm">
              {search.length === 0
                ? "Qidirish uchun yozing"
                : "Kamida 4 ta harf kiritish kerak"}
            </p>
          ) : list.length === 0 ? (
            <p className="text-center text-gray-400 py-3 text-sm">
              Foydalanuvchilar topilmadi
            </p>
          ) : (
            list.map((user: any) => {
              const isSelected = selectedUsersList.some(
                (u) => u.id === user.id
              );
              return (
                <div
                  key={user.id}
                  onClick={() => toggleUserSelection(user)}
                  className={`flex items-center gap-3 p-2 cursor-pointer transition ${isSelected ? "bg-indigo-100" : "hover:bg-gray-50"
                    }`}>
                  <div className="relative">
                    <Avatar className="w-[40px] h-[40px]">
                      <AvatarImage
                        src={BASE_URL_FILE + user?.photo}
                        alt={user?.fullname}
                        className="object-cover"
                      />
                      <AvatarFallback>
                        {user?.fullname?.[0]?.toUpperCase() ?? "?"}
                      </AvatarFallback>
                    </Avatar>
                    {isSelected && (
                      <div className="absolute -top-1 -right-1 bg-indigo-600 rounded-full p-0.5 border-2 border-white">
                        <Plus size={10} color="white" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{user.fullname}</p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                    <p className="text-xs text-gray-500">{user?.phone}</p>
                  </div>
                  {isSelected && (
                    <div className="text-indigo-600 text-xs font-medium">
                      Tanlandi
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <DialogFooter className="flex justify-end gap-2 mt-3">
          <DialogClose asChild>
            <Button variant="outline">Bekor qilish</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              onClick={handleInvite}
              disabled={isLoading || selectedUsersList.length === 0}>
              {isLoading
                ? "Qo‘shilmoqda..."
                : `Qo‘shish (${selectedUsersList.length})`}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
