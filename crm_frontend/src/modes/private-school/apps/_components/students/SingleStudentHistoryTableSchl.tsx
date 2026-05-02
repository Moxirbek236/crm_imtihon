import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useGetSchoolStudentHistorySingleQuery } from "@/features/student/studentApi";
import EmptyData from "@/components/ui/EmptyData";

interface Props {
    studentId: number;
}

export default function SingleStudentHistoryTableSchl({ studentId }: Props) {
    const branchId = useSelector((state: RootState) => state.branch.branchId);

    const { data, isLoading, error } = useGetSchoolStudentHistorySingleQuery(
        { id: studentId, branchId: Number(branchId) },
        { skip: !studentId || !branchId }
    );

    const historyItems: any[] = data?.data?.history || [];

    if (isLoading) {
        return <div className="p-6 text-center text-gray-500">Yuklanmoqda...</div>;
    }

    if (error || historyItems.length === 0) {
        return (
            <div className="w-full bg-white rounded-xl p-8 text-center">
                <EmptyData />
                <p className="text-gray-500 mt-2">Ushbu o'quvchida tarix ma'lumotlari mavjud emas.</p>
            </div>
        );
    }

    const getReason = (reason: any) => {
        if (!reason) return "—";
        if (typeof reason === "string") return reason;
        return reason.uz || reason.ru || reason.en || "—";
    };

    return (
        <div className="w-full mt-2">
            <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
                {/* Desktop ko'rinishi (Jadval) */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                        <thead className="bg-gray-50 border-b">
                            <tr className="text-xs text-gray-600">
                                <th className="p-4 font-medium w-[25%]">Kim tomonidan</th>
                                <th className="p-4 font-medium w-[40%]">Sabab</th>
                                <th className="p-4 font-medium">Holat</th>
                                <th className="p-4 font-medium text-right">Sana</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {historyItems.map((hist, index) => (
                                <tr key={index} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 text-sm font-medium text-gray-900">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0 uppercase">
                                                {hist.by ? hist.by.charAt(0) : "U"}
                                            </div>
                                            {hist.by || "Noma'lum"}
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-gray-600">
                                        {getReason(hist.reason)}
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-medium uppercase ${hist.status === "ACTIVE" ? "bg-green-100 text-green-700" :
                                                hist.status === "FREEZ" ? "bg-blue-100 text-blue-700" :
                                                    hist.status === "DELETE" || hist.status === "EXITE" ? "bg-red-100 text-red-700" :
                                                        hist.status === "ADD" ? "bg-purple-100 text-purple-700" :
                                                            "bg-gray-100 text-gray-700"
                                            }`}>
                                            {hist.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-gray-500 text-right">
                                        {hist.date ? new Date(hist.date).toLocaleString("uz-UZ", {
                                            day: "2-digit", month: "2-digit", year: "numeric",
                                            hour: "2-digit", minute: "2-digit",
                                        }) : "—"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobil ko'rinishi (Karta) */}
                <div className="md:hidden flex flex-col gap-3 p-4 bg-gray-50">
                    {historyItems.map((hist, index) => (
                        <div key={`m-${index}`} className="bg-white border rounded-xl p-4 flex flex-col gap-3 shadow-sm">
                            <div className="flex justify-between items-start gap-2">
                                <div className="flex flex-col gap-0.5">
                                    <div className="font-semibold text-gray-900 text-sm">
                                        {hist.date ? new Date(hist.date).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "—"}
                                        <span className="text-gray-400 font-normal text-xs ml-1">
                                            {hist.date ? new Date(hist.date).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" }) : ""}
                                        </span>
                                    </div>
                                </div>
                                <span className={`shrink-0 px-2 py-1 border rounded-md text-[10px] font-semibold uppercase flex items-center gap-1.5 ${hist.status === "ACTIVE" ? "border-green-200 text-green-700 bg-green-50" :
                                        hist.status === "FREEZ" ? "border-blue-200 text-blue-700 bg-blue-50" :
                                            hist.status === "DELETE" || hist.status === "EXITE" ? "border-red-200 text-red-700 bg-red-50" :
                                                hist.status === "ADD" ? "border-purple-200 text-purple-700 bg-purple-50" :
                                                    "border-gray-200 text-gray-700 bg-gray-50"
                                    }`}>
                                    <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                    {hist.status}
                                </span>
                            </div>
                            <div className="flex flex-col gap-1 border-t border-b py-2 border-gray-100">
                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">SABAB</span>
                                <span className="text-sm text-gray-800">{getReason(hist.reason)}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0 uppercase">
                                    {hist.by ? hist.by.charAt(0) : "U"}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-semibold text-gray-900">{hist.by || "Noma'lum"}</span>
                                    <span className="text-[10px] text-gray-500 uppercase font-semibold tracking-wide">Kim tomonidan</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
