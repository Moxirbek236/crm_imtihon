import StudentProfileLeftContentInfo from "@/components/_studentProfile/StudentProfileLeftContentInfo";
import StudentProfileHeader from "@/components/_studentProfile/StudentProfileHeader";
import { useAuth } from "@/contexts/AuthContext";
import { useGetStudentByIdQuery } from "@/features/student/studentApi";
import StudentDetailRight from "./StudentDetailRight";

export default function StudentDetail() {
  const { userId, branchId } = useAuth();
  let studentId = userId;
  const { data, isLoading, error, refetch } = useGetStudentByIdQuery(
    {
      id: studentId,
      branchId: Number(branchId),
    },
    { skip: !branchId }
  );

  return (
    <div className="px-4 md:px-6">
      <StudentProfileHeader
        data={data}
        isLoading={isLoading}
        error={error}
        studentId={studentId}
        refetch={refetch}
      />
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 md:gap-6 mb-10">
        <div className="col-span-1 lg:col-span-2 bg-white p-4 md:p-6 rounded-xl shadow-sm h-fit">
          <StudentProfileLeftContentInfo />
        </div>
        <StudentDetailRight

          data={data}
          isLoading={isLoading}
          error={error}
          studentId={studentId}
        />
      </div>
    </div>
  );
}
