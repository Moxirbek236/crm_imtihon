
import { Button } from "@/components/ui/button";
import Pencel from "@/components/svg/Pencel";
import Delete from "@/components/svg/Delete";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import TeacherCreateClass from "./TeacherCreateClass";
import StudentCreateClass from "./StudentCreateClass";
import ClassDeleteModal from "./ClassDeleteModal";
import ClassUpdate from "./ClassUpdate";

export interface ClassSubject {
  subject: {
    id: number;
    name: string;
  };
  teacher: {
    id: number;
    fullname: string;
  };
}

export interface ClassStudent {
  id: number;
  fullname: string;
  phone?: string;
  photo?: string;
}

export interface ClassData {
  id: number;
  branchId: number;
  price: number;
  classLatter: string;
  classNumber: number;
  classTeacherId: number;
  classStudent: ClassStudent[];
  roomId: number;
  classSubjects: ClassSubject[];
  description?: string;
}

interface ClassInfoHeaderProps {
  classData: ClassData;
}

export default function ClassInfoHeader({ classData }: ClassInfoHeaderProps) {
  const { id, classLatter, classNumber, description } = classData;
  const [EditOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="">
      <button
        onClick={() => navigate("/classes")}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-3"
      >
        <ArrowLeft className="w-4 h-4" />
        Sinflarga qaytish
      </button>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-[20px] sm:text-[26px] font-semibold text-gray-900">
              {`${classNumber}${classLatter}`}
              {description && description.trim() && (
                <span className="text-sm font-normal text-gray-500 ml-2">{description}</span>
              )}
            </h1>
          </div>
        </div>
        {user.role !== "TEACHER" && (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
            <Button
              onClick={() => setEditOpen(true)}
              className="flex items-center text-[12px] sm:text-[14px] gap-[6px] duration-300 bg-transparent text-black hover:bg-gray-100 rounded-lg px-3 sm:px-4 py-1.5 sm:py-2"
              title="Tahrirlash">
              <Pencel color="black" />
              <span className="hidden xs:inline">Tahrirlash</span>
            </Button>

            <TeacherCreateClass />
            <StudentCreateClass />

            <Button
              onClick={() => setDeleteOpen(true)}
              className="flex items-center text-[14px] gap-[6px] duration-300 bg-[#D92D20] text-white hover:bg-[#b71c1c] rounded-lg px-[16px] py-[10px]"
              title="O'chirish">
              <Delete color="white" />
            </Button>
          </div>
        )}
      </div>

      {user.role !== "TEACHER" && (
        <>
          <ClassUpdate
            classId={classData.id}
            open={EditOpen}
            onClose={() => setEditOpen(false)}
          />
          <ClassDeleteModal
            type="active"
            open={deleteOpen}
            onClose={() => setDeleteOpen(false)}
            classId={classData.id}
            className={classData.classNumber + classData.classLatter}
          />
        </>
      )}
    </div>
  );
}
