import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { chevronr, homepng } from "@/assets";
import { Link, useParams } from "react-router-dom";
import { BASE_URL_FILE } from "@/lib/constants";
import { Pencil } from "lucide-react";
import { useState } from "react";
import StudentUpdateSchl from "./UpdateStudentSchl";
import StudentDeleteSchool from "@/components/_students/StudentDeleteSchool";
import StudentDeleteProfileSchool from "@/components/_students/StudentDeleteProfileSchool";

export default function StudentProfileHeaderSchl({
  student, isError, isLoading
}) {

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [openStudentUpdate, setOpenStudentUpdate] = useState(false);
  const [openStudentDelete, setOpenStudentDelete] = useState(false);

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  if (isError || !student) {
    return <div className="p-6 text-red-500">Student not found</div>;
  }


  return (
    <>
      <div className="w-full my-[20px] rounded-2xl">
        {/* Cover */}
        <div className="relative w-full h-48 bg-cover bg-center bg-image"></div>

        <div className="relative flex items-start justify-between max-w-[800px] mx-auto px-8 py-6">
          {/* Avatar */}
          <Avatar className="absolute -top-10 left-[-130px] w-[160px] h-[160px] border-4 border-white shadow-lg">
            <AvatarImage
              src={
                student.photo
                  ? `${BASE_URL_FILE}/${student.photo}`
                  : ""
              }
              alt={student.fullname}
              className="object-cover"
            />
            <AvatarFallback>
              {student.fullname?.[0]?.toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>

          {/* Breadcrumb */}
          <div className="flex items-center text-sm text-gray-500 mb-2">
            <span className="flex items-center gap-[8px]">
              <Link to="/" className="text-lg">
                <img src={homepng} alt="" />
              </Link>

              <span className="mx-2">
                <img src={chevronr} alt="" />
              </span>

              <Link to="/students" className="hover:underline">
                Students
              </Link>
            </span>

            <span className="mx-2">
              <img src={chevronr} alt="" />
            </span>

            <div className="max-w-[280px] px-2 py-1 rounded-md bg-[#F9FAFB] text-gray-700 font-medium truncate">
              {student.fullname}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-3 mt-[50px]">
            <button
              onClick={() => {
                setSelectedStudent(student);
                setOpenStudentUpdate(true);
              }}
              className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
            >
              <Pencil size={18} />
            </button>
            <StudentDeleteProfileSchool
              studentId={student?.id}
              studentName={student?.fullname}
            />
          </div>
        </div>
      </div>
      <StudentUpdateSchl studentId={selectedStudent?.id} open={openStudentUpdate} setOpen={setOpenStudentUpdate} />
      <StudentDeleteSchool
        open={openStudentDelete}
        setOpen={setOpenStudentDelete}
        studentId={selectedStudent?.id}
        studentName={selectedStudent?.fullname}
        onSuccess={() => { }}
      />
    </>

  );
}
