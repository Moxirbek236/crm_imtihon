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
import { Trash2, Plus, Home, Loader2, RefreshCcw, Copy } from "lucide-react";
import { RiSearch2Line } from "react-icons/ri";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useSearchBotUsersQuery } from "@/features/bot/botApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { toast } from "sonner";

export default function TelegramSubscribersTable() {
    const branchId = useSelector((state: RootState) => state.branch.branchId);
    const userStatus = useSelector((state: RootState) => state.user.profile?.status);
    const isSchool = userStatus === "PRIVATE";
    const [searchTerm, setSearchTerm] = useState("");
    const [limit, setLimit] = useState("10");
    const [selectedRole, setSelectedRole] = useState(() => isSchool ? "SCHOOL_STUDENT" : "STUDENT");

    const { data, isLoading, refetch } = useSearchBotUsersQuery(
        { branchId, search: searchTerm, role: selectedRole },
        { skip: !branchId }
    );

    const subscribers = useMemo(() => data?.data || [], [data]);

    return (
        <div className="w-full">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <h2 className="text-[18px] text-[#101828] font-[600]">
                    Telegram botga obuna bo'lganlar
                </h2>

                <div className="flex items-center gap-3">
                    <Button className="bg-main hover:bg-main/90 h-10 px-5 rounded-[8px] flex items-center gap-2 font-[600]">
                        <Plus size={16} />
                        <span>Qo'shish</span>
                    </Button>
                    <Button variant="outline" className="h-10 px-5 rounded-[8px] border-[#D0D5DD] flex items-center gap-2 text-[#344054] font-[600] hover:bg-gray-50">
                        <Home size={16} />
                        <span>Bosh sahifa</span>
                    </Button>
                </div>
            </div>

            {/* Table Controls */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-2 text-[14px] text-[#475467]">
                    <span>Show</span>
                    <Select value={limit} onValueChange={setLimit}>
                        <SelectTrigger className="w-[70px] h-9 border-[#D0D5DD] rounded-[8px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="10">10</SelectItem>
                            <SelectItem value="25">25</SelectItem>
                            <SelectItem value="50">50</SelectItem>
                        </SelectContent>
                    </Select>
                    <span>entries</span>
                </div>

                <div className="flex items-center gap-4">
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

                    <div className="relative">
                        <RiSearch2Line className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <Input
                            placeholder="Qidirish..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full md:w-[260px] h-10 pl-10 border-[#D0D5DD] rounded-[8px]"
                        />
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => refetch()}
                        className="h-10 px-3 border-[#D0D5DD] rounded-[8px] text-[#667085] hover:bg-gray-50"
                    >
                        <RefreshCcw size={18} />
                    </Button>
                </div>
            </div>

            {/* Table */}
            <div className="border border-[#EAECF0] rounded-[10px] overflow-hidden bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-[#F9FAFB] border-b border-[#EAECF0]">
                            <tr className="text-[12px] text-[#475467] font-[600] uppercase tracking-wider">
                                <th className="p-4 w-12 text-center">№</th>
                                <th className="p-4">O'QUVCHI</th>
                                <th className="p-4 text-left">TELEGRAM</th>
                                <th className="p-4 text-center">ID</th>
                                <th className="p-4 text-center">STATUS</th>
                                <th className="p-4 text-left">EMAIL</th>
                                <th className="p-4 text-right">AMALLAR</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAECF0]">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={7} className="p-10 text-center">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-main" />
                                    </td>
                                </tr>
                            ) : subscribers.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-10 text-center text-gray-500">
                                        Obuna bo'lganlar topilmadi
                                    </td>
                                </tr>
                            ) : (
                                subscribers.map((sub: any, index: number) => (
                                    <tr key={sub.botLoginId} className="hover:bg-[#F9FAFB] transition-colors text-[14px] text-[#344054]">
                                        <td className="p-4 text-center">{index + 1}</td>
                                        <td className="p-4 font-[600] text-main">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                                                    {sub.user?.photo ? (
                                                        <img
                                                            src={`${BASE_URL_FILE}${sub.user.photo}`}
                                                            alt={sub.user.fullname}
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => {
                                                                (e.target as HTMLImageElement).src = "https://avatar.iran.liara.run/public";
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center bg-gray-100 text-[10px] font-bold text-gray-500">
                                                            {sub.user?.fullname?.charAt(0) || "?"}
                                                        </div>
                                                    )}
                                                </div>
                                                <span>{sub.user?.fullname || "-"}</span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-left text-[#667085] italic">
                                            {sub.telegramUsername ? (
                                                <div
                                                    className="flex items-center justify-start gap-2 cursor-pointer hover:text-main transition-colors group"
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(`@${sub.telegramUsername}`);
                                                        toast.success("Telegram username nusxalandi!");
                                                    }}
                                                >
                                                    <span>@{sub.telegramUsername}</span>
                                                    <Copy size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                            ) : (
                                                sub.chatId ? "Mavjud" : "Mavjud emas"
                                            )}
                                        </td>
                                        <td className="p-4 text-center font-mono text-[#475467]">{sub.botLoginId}</td>
                                        <td className="p-4 text-center">
                                            <span className={`inline-flex px-[8px] py-[2px] rounded-[6px] text-[12px] font-[500] border ${sub.chatId
                                                ? "bg-[#ECFDF3] text-[#027A48] border-[#ABEFC6]"
                                                : "bg-[#F9FAFB] text-[#475467] border-[#EAECF0]"
                                                }`}>
                                                {sub.chatId ? "Ulangan" : "Ulanmagan"}
                                            </span>
                                        </td>
                                        <td className="p-4 text-left text-[#667085] italic">{sub.user?.email || "-"}</td>
                                        <td className="p-4 text-right">
                                            <button className="text-[#F04438] hover:bg-red-50 p-2 rounded-[8px] transition-colors">
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Global Pagination pattern */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-[#EAECF0] bg-white">
                    <p className="text-[14px] text-[#475467]">
                        {subscribers.length > 0 ? `1 dan ${subscribers.length} gacha yozuvlar ko'rsatilmoqda` : "Yozuvlar mavjud emas"}
                    </p>
                    <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" className="h-9 px-3 rounded-[8px] text-[#667085]" disabled>
                            Oldingi
                        </Button>
                        <Button size="sm" className="bg-[#F9F5FF] text-main hover:bg-[#F4EBFF] w-9 h-9 p-0 rounded-[8px] font-[600]">
                            1
                        </Button>
                        <Button variant="ghost" size="sm" className="h-9 px-3 rounded-[8px] text-[#667085]" disabled>
                            Keyingi
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
