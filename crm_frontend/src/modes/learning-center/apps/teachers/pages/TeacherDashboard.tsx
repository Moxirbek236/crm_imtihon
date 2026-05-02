import TeacherAppHeader from "../_components/common/_dashboard/TeacherAppHeader";
import TeacherCards from "../_components/common/_dashboard/TeacherCards";
import Schedule from "@/components/_dashboard/Schedule";

export default function TeacherDashboard() {
  return (
    <div className="md:px-6 px-2 flex flex-col gap-4">
      <TeacherAppHeader />
      <div className="w-full ">
        <TeacherCards />
      </div>
      {/* <div>
        <AttendanceChart />
      </div> */}

      <div>
        <Schedule />
      </div>
    </div>
  );
}
