import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { eduCoin } from "@/assets";
import { BASE_URL_FILE } from "@/lib/constants";
import EmptyData from "@/components/ui/EmptyData";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/store";

import { useGetAllArchivedEmployeesQuery } from "@/features/employees/employeesApi";
import EmployeeHardDelete from "./EmployeeHardDelete";
import EmployeeRestore from "./EmployeeRestore";
import { formatDate } from "@/lib/helpers/ui";
import { useState } from "react";

export default function EmployeeArchiveTable() {
    const branchId = useSelector((state: RootState) => state.branch.branchId);
    const [page, setPage] = useState<number>(1);
    const LIMIT = 10;

    const { data, error, isLoading, refetch } = useGetAllArchivedEmployeesQuery({ 
        branchId,
        page,
        limit: LIMIT
    });
    const employees = data?.data || [];

    if (isLoading) return <p className="text-gray-500 p-4">Yuklanmoqda...</p>;
    if (error || !employees || employees.length === 0) return <EmptyData />;

    return (
        <div className="w-full mt-[10px]">
            <div className="border rounded-lg overflow-hidden bg-white">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 border-b">
                            <tr className="text-xs text-gray-600">
                                <th className="p-4 font-medium">
                                    #
                                </th>
                                <th className="p-4 font-medium">Nomi</th>
                                <th className="p-4 font-medium">Lavozimi</th>
                                <th className="p-4 font-medium">Telefon raqami</th>
                                <th className="p-4 font-medium hidden xl:table-cell">Email</th>
                                <th className="p-4 font-medium hidden 2xl:table-cell">Tug'ilgan sana</th>
                                <th className="p-4 font-medium">Coin</th>
                                <th className="p-4 font-medium text-right">Amallar</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {employees.map((emp,index) => (
                                <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4">
                                        {(page - 1) * LIMIT + index + 1}
                                    </td>

                                    {/* Name */}
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="w-10 h-10">
                                                <AvatarImage
                                                    src={emp.photo ? `${BASE_URL_FILE}/${emp.photo}` : ""}
                                                    alt={emp.name}
                                                    onError={(e) => {
                                                        e.currentTarget.src = "";
                                                    }}
                                                />
                                                <AvatarFallback>
                                                    {emp.name ? emp.name.charAt(0).toUpperCase() : "U"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="text-sm normal-case text-gray-900 font-medium">
                                                {emp.name}
                                            </span>
                                        </div>
                                    </td>

                                    {/* Role */}
                                    <td className="p-4">
                                        <Badge
                                            className="px-2 py-[2px] rounded-full border border-[#FECDCA] 
                      bg-[#FEF3F2] text-[#B42318] text-[12px] font-medium leading-[18px]">
                                            {emp.role || "No role"}
                                        </Badge>
                                    </td>

                                    {/* Phone */}
                                    <td className="p-4">
                                        <span className="text-sm text-gray-700">{emp.phone}</span>
                                    </td>

                                    {/* Email */}
                                    <td className="p-4 hidden xl:table-cell">
                                        <span className="text-sm text-gray-700 truncate max-w-[150px] inline-block">
                                            {emp.email}
                                        </span>
                                    </td>

                                    {/* Birth Date */}
                                    <td className="p-4 hidden 2xl:table-cell">
                                        <span className="text-sm text-gray-700">
                                            {formatDate(emp.birthDay)}
                                        </span>
                                    </td>

                                    {/* Coin */}
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-1.5 min-w-[60px]">
                                                <img className="w-[20px]" src={eduCoin} alt="" />
                                                <span className="text-sm font-semibold text-gray-900">
                                                    {emp.coins || 0}
                                                </span>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Actions */}
                                    <td className="p-4">
                                        <div className="flex justify-end gap-2 text-gray-500">
                                            <EmployeeRestore employeeId={emp.id} />
                                            <EmployeeHardDelete employeeId={emp.id} branchId={branchId} />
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
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50">
                        Previous
                    </Button>
                    <div className="flex items-center gap-1">
                        {Array.from({ length: data?.meta?.totalPages || 1 }, (_, i) => (
                            <Button 
                                key={i + 1}
                                size="sm" 
                                variant={page === i + 1 ? "secondary" : "ghost"} 
                                onClick={() => setPage(i + 1)}
                                className={`h-9 w-9 rounded-md text-sm ${page === i + 1
                                    ? "bg-gray-100 text-gray-900 hover:bg-gray-200"
                                    : "text-gray-700 hover:bg-gray-100"
                                    }`}>
                                {i + 1}
                            </Button>
                        ))}
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page === data?.meta?.totalPages}
                        onClick={() => setPage(p => Math.min(data?.meta?.totalPages || 1, p + 1))}
                        className="rounded-lg px-4 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50">
                        Next
                    </Button>
                </div>
            </div>
        </div>
    );
}
