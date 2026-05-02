import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Search, RefreshCcw } from "lucide-react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useSearchBotUsersQuery, useSendMessageBotMutation } from "@/features/bot/botApi";
import { useGetRolePermissionsByBranchQuery } from "@/features/role-permission/roleApi";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { BASE_URL_FILE } from "@/lib/constants";

// Phone formatting helper
const formatPhoneNumber = (phone: string | undefined | null) => {
    if (!phone) return "-";
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length === 12) {
        return `+${cleaned.slice(0, 3)} (${cleaned.slice(3, 5)}) ${cleaned.slice(5, 8)} ${cleaned.slice(8, 10)} ${cleaned.slice(10, 12)}`;
    }
    if (cleaned.length === 9) {
        return `+998 (${cleaned.slice(0, 2)}) ${cleaned.slice(2, 5)} ${cleaned.slice(5, 7)} ${cleaned.slice(7, 9)}`;
    }
    return phone;
};

export default function SendMessageGrid() {
    const branchId = useSelector((state: RootState) => state.branch.branchId);
    const userStatus = useSelector((state: RootState) => state.user.profile?.status);
    const isSchool = userStatus === "PRIVATE";
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [messageText, setMessageText] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [sendingToId, setSendingToId] = useState<number | null>(null);
    const [selectedRole, setSelectedRole] = useState(() => isSchool ? "SCHOOL_STUDENT" : "STUDENT");

    // Fetch All Roles for the branch
    const { data: rolesData } = useGetRolePermissionsByBranchQuery(branchId, {
        skip: !branchId,
    });

    // Find the Role ID for the selected role
    const rolesArray = Array.isArray(rolesData?.data) ? rolesData.data : [];
    const roleInfo = rolesArray.find((r: any) => r.name === selectedRole || r.role === selectedRole);

    // Use Bot Search Query
    const { data: botData, isLoading, refetch } = useSearchBotUsersQuery(
        { branchId, search: searchTerm, role: selectedRole },
        { skip: !branchId }
    );

    const [sendMessage, { isLoading: isSending }] = useSendMessageBotMutation();

    const users = useMemo(() => botData?.data || [], [botData]);

    // Find the user being sent to (if single select)
    const sendingToUser = useMemo(() => {
        if (!sendingToId) return null;
        return users.find((u: any) => Number(u.botLoginId) === sendingToId);
    }, [sendingToId, users]);

    const handleSelectAll = () => {
        if (selectedIds.length === users.length && users.length > 0) {
            setSelectedIds([]);
        } else {
            setSelectedIds(users.map((s) => Number(s.botLoginId)));
        }
    };

    const handleSelectOne = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
        );
    };

    const handleOpenBulkModal = () => {
        if (selectedIds.length === 0) return toast.error("Foydalanuvchilar tanlanmagan!");
        setSendingToId(null);
        setIsModalOpen(true);
    };

    const handleOpenSingleModal = (id: number) => {
        setSendingToId(id);
        setIsModalOpen(true);
    };

    const handleSendMessage = async () => {
        if (!messageText.trim()) return toast.error("Xabar matnini kiriting!");

        const idsToSend = sendingToId ? [sendingToId] : selectedIds;

        try {
            await sendMessage({
                branchId,
                role: selectedRole,
                ids: idsToSend,
                text: messageText,
            }).unwrap();
            toast.success("Xabar muvaffaqiyatli yuborildi!");
            setMessageText("");
            setIsModalOpen(false);
            if (!sendingToId) setSelectedIds([]);
        } catch (error: any) {
            toast.error(error?.data?.message || "Xabar yuborishda xatolik yuz berdi");
        }
    };

    return (
        <div className="w-full">
            {/* Title */}
            <h1 className="text-[20px] font-[600] text-[#1D2939] mb-6">
                Barchaga xabar yuborish
            </h1>

            {/* Unified Filter & Actions Row */}
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 mb-6">
                {/* Filters Group */}
                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]" size={16} />
                        <Input
                            placeholder="Ism bo'yicha"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-[180px] h-10 pl-9 border-[#D0D5DD] rounded-[8px] text-[14px] bg-white"
                        />
                    </div>

                    {/* Role Selector */}
                    <Select value={selectedRole} onValueChange={setSelectedRole}>
                        <SelectTrigger className="w-[140px] h-10 border-[#D0D5DD] rounded-[8px] text-[#667085] text-[14px] bg-white">
                            <SelectValue placeholder="Rol" />
                        </SelectTrigger>
                        <SelectContent>
                            {isSchool ? (
                                <SelectItem value="SCHOOL_STUDENT">O'quvchi</SelectItem>
                            ) : (
                                <SelectItem value="STUDENT">Talaba</SelectItem>
                            )}
                            <SelectItem value="TEACHER">Ustoz</SelectItem>
                            <SelectItem value="PARENT">Ota-ona</SelectItem>
                        </SelectContent>
                    </Select>

                    <Button className="bg-[#7F56D9] hover:bg-[#7F56D9]/90 h-10 px-6 rounded-[8px] font-[600] text-[14px]">
                        Filtrlash
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => refetch()}
                        className="h-10 px-3 border-[#D0D5DD] rounded-[8px] text-[#667085] hover:bg-gray-50"
                    >
                        <RefreshCcw size={18} />
                    </Button>
                </div>

                {/* Actions Group */}
                <div className="flex items-center gap-2 ml-auto xl:ml-0">
                    <Button
                        variant="outline"
                        onClick={handleSelectAll}
                        className="h-10 border-[#D0D5DD] text-[#7F56D9] font-[600] rounded-[8px] px-4 text-[14px] hover:bg-gray-50"
                    >
                        {selectedIds.length === users.length && users.length > 0 ? "Belgilashni bekor qilish" : "Hammasini belgilash"}
                    </Button>
                    <Button
                        onClick={handleOpenBulkModal}
                        disabled={selectedIds.length === 0}
                        className="bg-[#11C1D1] hover:bg-[#11C1D1]/90 h-10 px-6 text-white font-[600] rounded-[8px] text-[14px]"
                    >
                        Xabar yuborish
                    </Button>
                </div>
            </div>

            {/* Table Container */}
            <div className="bg-white border border-[#EAECF0] rounded-[10px] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-[#F9FAFB] border-b border-[#EAECF0]">
                            <tr className="text-[12px] text-[#475467] font-[600] uppercase tracking-wider">
                                <th className="p-4 w-[50px] text-center">
                                    <Checkbox
                                        checked={selectedIds.length === users.length && users.length > 0}
                                        onCheckedChange={handleSelectAll}
                                    />
                                </th>
                                <th className="p-4 w-[60px] text-center">#</th>
                                <th className="p-4">ISMI</th>
                                <th className="p-4 text-left">TELEFON</th>
                                <th className="p-4 text-left">TELEGRAM BOT</th>
                                <th className="p-4 text-right">XABAR</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAECF0]">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="p-10 text-center">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-main" />
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-10 text-center text-gray-500">
                                        Foydalanuvchilar topilmadi
                                    </td>
                                </tr>
                            ) : (
                                users.map((user: any, index: number) => (
                                    <tr key={user.botLoginId} className="hover:bg-[#F9FAFB] transition-colors text-[14px] text-[#344054]">
                                        <td className="p-4 text-center">
                                            <Checkbox
                                                checked={selectedIds.includes(Number(user.botLoginId))}
                                                onCheckedChange={() => handleSelectOne(Number(user.botLoginId))}
                                            />
                                        </td>
                                        <td className="p-4 text-center text-[#667085]">{index + 1}</td>
                                        {/* Nested user data handling with Photo */}
                                        <td className="p-4 font-[600] text-[#101828]">
                                            <div className="flex items-center gap-2">
                                                {/* Photo Display */}
                                                <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                                                    {user.user?.photo ? (
                                                        <img
                                                            src={`${BASE_URL_FILE}${user.user.photo}`}
                                                            alt={user.user.fullname}
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => {
                                                                (e.target as HTMLImageElement).src = "https://avatar.iran.liara.run/public";
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center bg-gray-100 text-[10px] font-bold text-gray-500">
                                                            {user.user?.fullname?.charAt(0) || "?"}
                                                        </div>
                                                    )}
                                                </div>
                                                <span>{user.user?.fullname || "-"}</span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-left font-[500] whitespace-nowrap">
                                            {formatPhoneNumber(user.user?.phone)}
                                        </td>
                                        <td className="p-4 text-left">
                                            {user.chatId ? (
                                                <span className="inline-flex px-3 py-1 rounded-[6px] bg-[#ECFDF3] text-[#027A48] text-[11px] font-[600] border border-[#6CE9A6]">
                                                    Ulangan
                                                </span>
                                            ) : (
                                                <span className="inline-flex px-3 py-1 rounded-[6px] bg-[#FEE4E2] text-[#F04438] text-[11px] font-[600] border border-[#FDA29B]">
                                                    Ulanmagan
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4 text-right">
                                            <Button
                                                size="sm"
                                                onClick={() => handleOpenSingleModal(Number(user.botLoginId))}
                                                className="bg-[#7F56D9] hover:bg-[#7F56D9]/90 h-[32px] px-5 text-[12px] font-[600] rounded-[6px] text-white"
                                            >
                                                Yuborish
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Message Modal */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-[500px] rounded-[12px] p-6">
                    <DialogHeader>
                        <DialogTitle className="text-[18px] font-[600] text-[#101828]">
                            {sendingToUser ? (
                                <div className="flex flex-col gap-1">
                                    <span>
                                        <span className="text-main">{sendingToUser.user?.fullname}</span> ga xabar yuborish
                                    </span>
                                    {sendingToUser.telegramUsername && (
                                        <span className="text-[14px] font-[400] text-gray-500">
                                            @{sendingToUser.telegramUsername}
                                        </span>
                                    )}
                                </div>
                            ) : (
                                "Tanlanganlarga xabar yuborish"
                            )}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <label className="block text-sm font-[600] text-[#344054] mb-2">
                            Xabar matni
                        </label>
                        <Textarea
                            placeholder="Xabarni shu yerda yozing..."
                            value={messageText}
                            onChange={(e) => setMessageText(e.target.value)}
                            className="min-h-[150px] border-[#D0D5DD] rounded-[8px] focus:ring-main focus:border-main text-[14px]"
                        />
                    </div>
                    <DialogFooter className="flex gap-3 sm:justify-end">
                        <Button
                            variant="outline"
                            onClick={() => setIsModalOpen(false)}
                            className="h-10 px-6 rounded-[8px] border-[#D0D5DD] text-[#344054] font-[600]"
                        >
                            Bekor qilish
                        </Button>
                        <Button
                            disabled={isSending || !messageText.trim()}
                            onClick={handleSendMessage}
                            className="bg-[#7F56D9] hover:bg-[#7F56D9]/90 h-10 px-8 text-white font-[600] rounded-[8px] min-w-[120px]"
                        >
                            {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Yuborish
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
