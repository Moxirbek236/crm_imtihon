import TeacherGroupTable from "../_components/_groups/TeacherGroupTable";
import { useGetTeacherByIdQuery } from "@/features/teacher/teacherApi";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { STATIC_ROLES } from "@/config/roles";
import Loader from "@/components/customUI/Loader";
import GroupHeaderTeacher from "../_components/groupinfo/GroupHeaderTeaacher";
import TeacherMainInfoCards from "../_components/_groups/TeacherMainInfoCards";

export default function TeacherGroups() {
  const { user, branchId } = useAuth();
  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    if (user && user.role === STATIC_ROLES.TEACHER) {
      setUserId(user.id);
    }
  }, [user]);

  const {
    data: teacher,
    isLoading,
    error,
  } = useGetTeacherByIdQuery(
    { id: userId, branchId },
    {
      skip: !userId || !branchId || isNaN(Number(branchId)),
    }
  );

  if (isLoading) return <Loader />;
  //   if (error) return <EmptyData />;

  return (
    <div className="px-6 min-vh-100">
      <GroupHeaderTeacher />
      {/* <TeacherMainInfoCards/> */}
      <TeacherGroupTable groups={teacher?.groups} />
    </div>
  );
}
