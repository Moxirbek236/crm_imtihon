import React from "react";
import { useParams } from "react-router-dom";
import EmployeeHeader from "./EmployeeHeader";
import EmployeeLeftContent from "./EmployeeLeftContent";
import EmployeeRightCoin from "./EmployeeRightCoin";
import { useGetEmployeeByIdQuery } from "@/features/employees/employeesApi";

const EmployeeProfile = () => {
  const { employeeId } = useParams<{ employeeId: string }>();

  const {
    data: employeeData,
    isLoading: isEmployeeLoading,
    isError: isEmployeeError,
  } = useGetEmployeeByIdQuery(Number(employeeId), {
    skip: !employeeId,
  });

  return (
    <div className="min-h-screen bg-gray-50/50 pb-12">
      <div className="w-full px-6">
        <EmployeeHeader
          data={employeeData}
          isLoading={isEmployeeLoading}
          isError={isEmployeeError}
          employeeId={Number(employeeId)}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          {/* Left Content - Employee Information */}
          <div className="lg:col-span-4 h-full">
            <EmployeeLeftContent
              data={employeeData}
              isLoading={isEmployeeLoading}
              isError={isEmployeeError}
            />
          </div>

          {/* Right Content - Coins Section */}
          <div className="lg:col-span-8 h-full">
            <EmployeeRightCoin employeeId={Number(employeeId)} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeProfile;
