import type { RootState } from "@/app/store";
import StudentLeftContent from "@/components/_studentProfile/StudentLeftContent";
import StudentProfileHeader from "@/components/_studentProfile/StudentProfileHeader";
import StudentProfileRight from "@/components/_studentProfile/StudentProfileRight";
import { useAuth } from "@/contexts/AuthContext";
import { useGetStudentByIdQuery } from "@/features/student/studentApi";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

export default function StudentProfile() {
  const { studentId } = useParams();
  const { branchId } = useAuth();
  const { data, isLoading, error, refetch } = useGetStudentByIdQuery({
    id: +studentId,
    branchId: Number(branchId),
  });

  return (
    <div className="px-3 md:px-6">
      <StudentProfileHeader
        data={data}
        isLoading={isLoading}
        error={error}
        studentId={studentId}
        refetch={refetch}
      />
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 md:gap-6 mb-10">
        <StudentLeftContent />
        <StudentProfileRight
          data={data}
          isLoading={isLoading}
          error={error}
          studentId={studentId}
        />
      </div>
    </div>
  );
}
