import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Eye, Download } from "lucide-react";
import { format } from "date-fns";
import { eduCoin } from "@/assets";
import { useGetUsersByRoleQuery } from "@/features/role-permission/roleApi";
import { BASE_URL_FILE } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";

// 🔸 Typelar
interface RoleUser {
  id: number;
  photo: string;
  name: string;
  phone: string;
  email: string;
  birthDay: string;
  createdAt: string;
  coins?: number;
}

interface RoleUserResponse {
  success: boolean;
  data: RoleUser[];
}

export default function UserTable({
  branchId,
  roleName,
}: {
  branchId: number;
  roleName: string;
}) {
  // ✅ API dan ma'lumot olish
  const { data, isLoading, isError, refetch } = useGetUsersByRoleQuery({
    branchId,
    role: roleName,
  });

  const employees = data?.data ?? [];

  const formatDate = (date: string) => {
    try {
      return format(new Date(date), "dd.MM.yyyy");
    } catch {
      return "-";
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 space-y-2">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="w-full h-10 rounded-md" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center text-red-500 p-6 font-medium">
        Xatolik yuz berdi. Iltimos, keyinroq urinib ko‘ring.
      </div>
    );
  }

  return (
    <div className="w-full mt-2 border rounded-lg overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs text-gray-600">
              <th className="p-4 font-medium">
                <Checkbox />
              </th>
              <th className="p-4 font-medium">Nomi</th>
              <th className="p-4 font-medium">Lavozimi</th>
              <th className="p-4 font-medium">Telefon</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 font-medium">Tug‘ilgan sana</th>
              <th className="p-4 font-medium">Yaratilgan sana</th>
              <th className="p-4 font-medium text-right">Amallar</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {employees.length !== 0
              ? employees.map((emp) => (
                  <tr
                    key={emp.id}
                    className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <Checkbox />
                    </td>

                    {/* Name */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage
                            src={
                              emp.photo ? `${BASE_URL_FILE}/${emp.photo}` : ""
                            }
                            alt={emp.name}
                            onError={(e) => {
                              e.currentTarget.src = "";
                            }}
                          />
                          <AvatarFallback>
                            {emp.name ? emp.name.charAt(0).toUpperCase() : "U"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm capitalize text-gray-900 font-medium">
                          {emp.name}
                        </span>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="p-4">
                      <Badge
                        className="px-2 py-[2px] rounded-full border border-[#FECDCA] 
                    bg-[#FEF3F2] text-[#B42318] text-[12px] font-medium leading-[18px]">
                        {roleName}
                      </Badge>
                    </td>

                    {/* Phone */}
                    <td className="p-4">
                      <span className="text-sm text-gray-700">{emp.phone}</span>
                    </td>

                    {/* Email */}
                    <td className="p-4">
                      <span className="text-sm text-gray-700">{emp.email}</span>
                    </td>

                    {/* Birth Date */}
                    <td className="p-4">
                      <span className="text-sm text-gray-700">
                        {formatDate(emp.birthDay)}
                      </span>
                    </td>

                    {/* Created Date */}
                    <td className="p-4">
                      <span className="text-sm text-gray-700">
                        {formatDate(emp.createdAt)}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-4">
                      <div className="flex justify-end gap-2 text-gray-500">
                        <button
                          className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                          <Eye size={18} />
                        </button>
                        <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                          <Download size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              : "Xodimlar topilmadi"}
          </tbody>
        </table>

        {employees.length === 0 && (
          <div className="text-center text-gray-500 py-6 text-sm">
            Xodimlar Ma’lumoti topilmadi
          </div>
        )}
      </div>
    </div>
  );
}
