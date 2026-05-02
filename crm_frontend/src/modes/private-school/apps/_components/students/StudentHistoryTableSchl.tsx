import { useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";
import { useGetSchoolStudentHistoryQuery } from "@/features/student/studentApi";
import EmptyData from "@/components/ui/EmptyData";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function StudentHistoryTableSchl() {
    const [currentPage, setCurrentPage] = useState<number>(1);
    const limit = 10;

    const branchId = useSelector((state: RootState) => state.branch.branchId);

    const { data, isLoading, error } = useGetSchoolStudentHistoryQuery({
        branchId: Number(branchId),
        page: currentPage,
        limit,
    });

    const studentsHistory: any[] = (data?.data || []).filter((s: any) => s.history?.length > 0);
    const totalPages = data?.meta?.totalPages || 1;
    const totalItems = data?.meta?.total || 0;

    const getReason = (reason: any) => {
        if (!reason) return "—";
        if (typeof reason === "string") return reason;
        return reason.uz || reason.ru || reason.en || "—";
    };

    if (isLoading) return <div className="p-6 text-center text-gray-500">Yuklanmoqda...</div>;
    if (error) return <EmptyData />;
    if (studentsHistory.length === 0) return <EmptyData />;

    return (
        <div className="w-full mt-[10px]">
            <div className="border rounded-lg overflow-hidden bg-white">
                {/* Desktop */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead className="bg-gray-50 border-b">
                            <tr className="text-xs text-gray-600">
                                <th className="p-4 font-medium w-[20%]">O'quvchi</th>
                                <th className="p-4 font-medium w-[20%]">Kim tomonidan</th>
                                <th className="p-4 font-medium w-[30%]">Sabab</th>
                                <th className="p-4 font-medium">Holat</th>
                                <th className="p-4 font-medium text-right">Sana</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {studentsHistory.map((student) =>
                                student.history.map((hist: any, index: number) => (
                                    <tr key={`${student.id}-${index}`} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 text-sm font-medium text-gray-900">{student.fullname}</td>
                                        <td className="p-4 text-sm text-gray-600">{hist.by || "—"}</td>
                                        <td className="p-4 text-sm text-gray-600">{getReason(hist.reason)}</td>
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
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile */}
                <div className="md:hidden flex flex-col gap-3 p-4 bg-gray-50">
                    {studentsHistory.map((student) =>
                        student.history.map((hist: any, index: number) => (
                            <div key={`m-${student.id}-${index}`} className="bg-white border rounded-xl p-4 flex flex-col gap-3 shadow-sm">
                                <div className="flex justify-between items-start gap-2">
                                    <div>
                                        <div className="text-[13px] font-semibold text-gray-900">{student.fullname}</div>
                                        <div className="text-xs text-gray-400">
                                            {hist.date ? new Date(hist.date).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "—"}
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
                                    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs uppercase">
                                        {hist.by ? hist.by.charAt(0) : "U"}
                                    </div>
                                    <span className="text-sm font-semibold text-gray-900">{hist.by || "Noma'lum"}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
                    <div className="text-sm text-gray-500">
                        Jami: <span className="font-medium text-gray-900">{totalItems} ta</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage <= 1} className="rounded-lg px-4 h-9 text-sm">
                            <ChevronLeft size={16} className="mr-1" /> Oldingi
                        </Button>
                        <span className="text-sm font-medium text-gray-700">{currentPage} / {totalPages}</span>
                        <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages} className="rounded-lg px-4 h-9 text-sm">
                            Keyingi <ChevronRight size={16} className="ml-1" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
