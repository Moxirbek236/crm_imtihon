import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { chevronr, eduCoin, homepng } from "@/assets";
import { Link } from "react-router-dom";
import { BASE_URL_FILE } from "@/lib/constants";
import EmployeeUpdate from "./EmployeeUpdate";
import EmployeeDelete from "./EmployeeDelete";
import { useState } from "react";
import { Pencil } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface EmployeeHeaderProps {
  data: any;
  isLoading: boolean;
  isError: boolean;
  employeeId: number;
}

export default function EmployeeHeader({
  data,
  isLoading,
  isError,
  employeeId,
}: EmployeeHeaderProps) {
  const { user } = useAuth();
  const [openUpdate, setOpenUpdate] = useState<boolean>(false);

  if (isLoading) {
    return (
      <div className="w-full h-64 bg-gray-100 animate-pulse rounded-2xl"></div>
    );
  }

  if (isError) {
    return (
      <div className="w-full p-8 text-center bg-red-50 rounded-2xl">
        <p className="text-red-600">Error loading employee data</p>
      </div>
    );
  }

  const employee = data?.data;
  if (!employee) return <div>No employee found</div>;

  const userRole = user?.role || "";

  return (
    <>
      <div className="w-full mt-[20px] rounded-2xl pb-8">
        {/* Cover Image */}
        <div className="relative w-full h-[180px] bg-cover bg-center bg-image rounded-2xl"></div>

        {/* Profile Header Content */}
        <div className="flex items-end justify-between px-8 mt-[-60px] relative z-10">
          <div className="flex items-end gap-6">
            <Avatar className="w-[130px] h-[130px] border-[6px] border-[#F8F9FA] shadow-sm bg-white shrink-0">
              <AvatarImage
                src={
                  employee.photo
                    ? `${BASE_URL_FILE}/${employee.photo}`
                    : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      employee.name
                    )}&background=E5E7EB&color=6B7280`
                }
                alt={employee.name}
                className="object-cover"
              />
              <AvatarFallback className="bg-gray-200 text-gray-500 font-bold text-4xl">
                {employee.name?.charAt(0)?.toUpperCase() || "E"}
              </AvatarFallback>
            </Avatar>

            {/* Breadcrumb */}
            <div className="flex items-center text-xs sm:text-sm text-gray-500 pb-4">
              <Link to="/" className="flex items-center hover:text-gray-900 transition-colors">
                <img src={homepng} alt="Home" className="w-[18px] h-[18px]" />
              </Link>
              <span className="mx-2">
                <img src={chevronr} alt=">" className="w-3 h-3 opacity-60" />
              </span>
              <Link
                to="/management/employee"
                className="hover:underline hover:text-gray-900 transition-colors font-medium">
                Xodimlar
              </Link>
              <span className="mx-2">
                <img src={chevronr} alt=">" className="w-3 h-3 opacity-60" />
              </span>
              <span className="text-gray-600 font-semibold uppercase">{employee.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 pb-4">
            {(userRole === "ADMIN" || userRole === "MANAGER" || userRole === "CREATOR") && (
              <>
                <EmployeeUpdate employeeId={employeeId} initialData={data} />
                <EmployeeDelete employeeId={employeeId} />
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
