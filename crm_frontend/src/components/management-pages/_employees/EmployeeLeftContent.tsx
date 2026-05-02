import React from "react";
import {
  Mail,
  Phone,
  Calendar,
  Briefcase,
  MapPin,
  User,
  Shield,
} from "lucide-react";
import { format } from "date-fns";

interface EmployeeLeftContentProps {
  data: any;
  isLoading: boolean;
  isError: boolean;
}

export default function EmployeeLeftContent({
  data,
  isLoading,
  isError,
}: EmployeeLeftContentProps) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6 animate-pulse">
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-6 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <p className="text-red-500 text-center">
          Ma'lumotlarni yuklashda xatolik yuz berdi
        </p>
      </div>
    );
  }

  const employee = data?.data;
  if (!employee) return null;

  // Format birth date
  const formattedBirthDate = employee.birthDay
    ? format(new Date(employee.birthDay), "dd.MM.yyyy")
    : "Ko'rsatilmagan";

  // Mock branches (from API we get branch IDs, for now mock names)
  const branchNames = employee.UserBranch?.map((branch: any) => {
    const branchMap: Record<number, string> = {
      1: "Filial 1",
      2: "Filial 2",
      3: "Asosiy filial",
    };
    return branchMap[branch.branchId] || `Filial ${branch.branchId}`;
  }) || ["Asosiy filial"];

  const infoItems = [
    {
      icon: User,
      label: "FIO",
      value: employee.name,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      icon: Mail,
      label: "Email",
      value: employee.email,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      icon: Phone,
      label: "Telefon raqam",
      value: employee.phone,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      icon: Calendar,
      label: "Tug'ilgan sana",
      value: formattedBirthDate,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
    {
      icon: Briefcase,
      label: "Lavozim",
      value: employee.role,
      color: "text-red-600",
      bgColor: "bg-red-50",
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      <div className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Xodim ma'lumotlari
        </h2>

        <div className="space-y-4">
          {infoItems.map((item, index) => (
            <div
              key={index}
              className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 transition-colors">
              <div className={`p-3 rounded-lg ${item.bgColor} flex-shrink-0`}>
                <item.icon className={`w-5 h-5 ${item.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-500 mb-1">{item.label}</p>
                <p className="text-gray-900 font-medium truncate">
                  {item.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Branches Section */}
        {/* <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-medium text-gray-900">
              Xodim mavjud bo'lgan filiallar
            </h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {branchNames.map((branchName: string, index: number) => (
              <div
                key={index}
                className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-lg border border-gray-200">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-gray-700">{branchName}</span>
              </div>
            ))}
          </div>
        </div> */}
      </div>
    </div>
  );
}
