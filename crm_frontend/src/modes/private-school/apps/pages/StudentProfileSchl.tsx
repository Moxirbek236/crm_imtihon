import {
  useGetSchoolStudentByIdQuery,
} from "@/features/student/studentApi";
import { useParams } from "react-router-dom";
import StudentRightCard from "../_components/students/StudentRightCard";
import StudentProfileHeaderSchl from "../_components/students/StudentProfileHeaderSchl";
import StudentLeftContentSchl from "../_components/students/StudentLeftContentSchl";

export default function StudentProfileSchl() {
  const { studentId } = useParams();

  const {
    data: student,
    isLoading,
    isError,
  } = useGetSchoolStudentByIdQuery(Number(studentId), { skip: !studentId });

  return (
    <div className="px-6">
      <StudentProfileHeaderSchl
        student={student}
        isLoading={isLoading}
        isError={isError}
      />
      <div className="grid grid-cols-7 gap-6 mt-12 mb-10">
        <StudentLeftContentSchl />
        <StudentRightCard
          classId={student?.classId || student?.data?.classId || student?.data?.class?.id}
          studentId={studentId ? Number(studentId) : undefined}
          classInfo={student?.class || student?.data?.class || undefined}
        />
      </div>
    </div>
  );
}
