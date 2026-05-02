
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Eye, Download, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Link, NavLink, useSearchParams } from "react-router-dom";
import { BASE_URL_FILE } from "@/lib/constants";
import EmptyData from "@/components/ui/EmptyData";
import { formatDate } from "@/lib/helpers/ui";
import { useAuth } from "@/contexts/AuthContext";
import { IoReturnUpBack } from "react-icons/io5";
import { useState } from "react";
import {
    useGetSchoolStudentArchiveQuery,
    useChangeSchoolStudentStatusMutation,
    useDeleteSchoolStudentMutation
} from "@/features/student/studentApi";
import StudentDeleteSchool from "@/components/_students/StudentDeleteSchool";
import { toast } from "sonner";

// Skeleton loader
function ArchiveTableSkeleton() {
    return (
        <div className="w-full mt-[10px]">
            <div className="border rounded-lg overflow-hidden bg-white">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b">
                        <tr className="text-xs text-gray-600">
                            <th className="p-4 font-medium w-10 text-center">№</th>
                            <th className="p-4 font-medium">Nomi</th>
                            <th className="p-4 font-medium">Sinf</th>
                            <th className="p-4 font-medium">Telefon</th>
                            <th className="p-4 font-medium">Tug'ilgan sanasi</th>
                            <th className="p-4 font-medium">Yaratilgan sana</th>
                            <th className="p-4 font-medium text-right">Amallar</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <tr key={i} className="animate-pulse">
                                <td className="p-4 w-10"><div className="h-4 w-4 bg-gray-200 rounded" /></td>
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-200 rounded-full" />
                                        <div className="h-4 w-28 bg-gray-200 rounded" />
                                    </div>
                                </td>
                                <td className="p-4"><div className="h-4 w-12 bg-gray-200 rounded" /></td>
                                <td className="p-4"><div className="h-4 w-24 bg-gray-200 rounded" /></td>
                                <td className="p-4"><div className="h-4 w-20 bg-gray-200 rounded" /></td>
                                <td className="p-4"><div className="h-4 w-20 bg-gray-200 rounded" /></td>
                                <td className="p-4"><div className="h-4 w-16 bg-gray-200 rounded ml-auto" /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default function StudentArchiveSchl() {
    const { branchId } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";

    // Fetch Archive Data
    const { data, isLoading, refetch } = useGetSchoolStudentArchiveQuery({
        branchId: Number(branchId),
        page,
        limit,
        search,
        // Add additional filters if needed (e.g. classId from filters)
    }, {
        skip: !branchId
    });

    const students = data?.data || [];
    const totalCount = data?.meta?.total || students.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));

    // State for actions
    const [changeStatus, { isLoading: isRestoring }] = useChangeSchoolStudentStatusMutation();
    const [openDelete, setOpenDelete] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<{ id: number; fullname: string } | null>(null);
    const [restoringId, setRestoringId] = useState<number | null>(null);

    const handleRestore = async (student: any) => {
        setRestoringId(student.id);
        try {
            // Restore / Unarchive: set status back to ACTIVE
            await changeStatus({ id: student.id, status: "ACTIVE" }).unwrap();
            toast.success("O'quvchi muvaffaqiyatli tiklandi");
            refetch();
        } catch (error: any) {
            toast.error("Xatolik yuz berdi");
            console.error(error);
        } finally {
            setRestoringId(null);
        }
    };

    const handleDeleteClick = (student: any) => {
        setSelectedStudent({ id: student.id, fullname: student.fullname });
        setOpenDelete(true);
    };

    const handlePageChange = (newPage: number) => {
        setSearchParams((prev) => {
            prev.set("page", newPage.toString());
            return prev;
        });
    };

    if (isLoading) return <ArchiveTableSkeleton />;
    if (students.length === 0) return <EmptyData onRetry={refetch} />;

    return (
        <div className="w-full mt-[10px]">
            <div className="border rounded-lg overflow-hidden bg-white">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 border-b">
                            <tr className="text-xs text-gray-600">
                                <th className="p-4 font-medium w-10 text-center">№</th>
                                <th className="p-4 font-medium">Nomi</th>
                                <th className="p-4 font-medium">Sinf</th>
                                <th className="p-4 font-medium">Telefon</th>
                                <th className="p-4 font-medium">Tug'ilgan sanasi</th>
                                <th className="p-4 font-medium">Yaratilgan sana</th>
                                <th className="p-4 font-medium text-right">Amallar</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {students.map((student: any, index: number) => (
                                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 text-sm font-medium text-gray-500 text-center">
                                        {(page - 1) * limit + index + 1}
                                    </td>

                                    {/* Name */}
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="w-10 h-10">
                                                <AvatarImage src={student.photo ? `${BASE_URL_FILE}/${student.photo}` : ""} />
                                                <AvatarFallback>{student.fullname?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <span className="text-sm font-medium text-gray-900">{student.fullname}</span>
                                        </div>
                                    </td>

                                    {/* Class */}
                                    <td className="p-4">
                                        <span className="text-sm text-gray-700">{student.class || (student.className + student.classLatter) || "-"}</span>
                                    </td>

                                    {/* Phone */}
                                    <td className="p-4">
                                        <span className="text-sm text-gray-700">{student.phone}</span>
                                    </td>

                                    {/* Birthday */}
                                    <td className="p-4">
                                        <span className="text-sm text-gray-700">{formatDate(student.birthday)}</span>
                                    </td>

                                    {/* Created At */}
                                    <td className="p-4">
                                        <span className="text-sm text-gray-700">{formatDate(student.createdAt)}</span>
                                    </td>

                                    {/* Actions */}
                                    <td className="p-4">
                                        <div className="flex justify-end gap-2 text-gray-500">
                                            {/* Restore Button */}
                                            <button
                                                disabled={restoringId === student.id}
                                                onClick={() => handleRestore(student)}
                                                className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                                                title="Tiklash"
                                            >
                                                {restoringId === student.id ? (
                                                    <div className="animate-spin h-4 w-4 border-2 border-gray-500 rounded-full border-t-transparent"></div>
                                                ) : (
                                                    <IoReturnUpBack size={18} />
                                                )}
                                            </button>
                                            <button
                                                onClick={() => handleDeleteClick(student)}
                                                className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                                                title="Butunlay o'chirish"
                                            >
                                                <Trash2 size={18} className="text-red-600" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page === 1}
                        onClick={() => handlePageChange(page - 1)}
                    >
                        Previous
                    </Button>

                    <div className="text-sm text-gray-500">
                        Page {page} of {totalPages}
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page === totalPages}
                        onClick={() => handlePageChange(page + 1)}
                    >
                        Next
                    </Button>
                </div>
            </div>

            <StudentDeleteSchool
                open={openDelete}
                setOpen={setOpenDelete}
                studentId={selectedStudent?.id}
                studentName={selectedStudent?.fullname}
                onSuccess={refetch}
                type="archive" // Ensure StudentDeleteSchool handles "archive" (permanent delete) type if checked
            />
        </div>
    );
}
