import { Button } from "@/components/ui/button";
import Pencel from "@/components/svg/Pencel";
import Delete from "@/components/svg/Delete";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ClassUpdate from "../../../_components/classes/ClassUpdate";
import ClassDeleteModal from "../../../_components/classes/ClassDeleteModal";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";

export default function ClassInfoHeaderTeacher({ classData }: any) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { classLatter, classNumber, description } = classData;
  const [EditOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { user } = useAuth();
  return (
    <div className="mt-5">
      <button
        onClick={() => navigate("/classes")}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-3"
      >
        <ArrowLeft className="w-4 h-4" />
        Sinflarga qaytish
      </button>
      <div className="flex items-center justify-between">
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
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setEditOpen(true)}
              className="flex items-center text-[14px] gap-[6px] duration-300 bg-transparent text-black hover:bg-gray-100 rounded-lg px-4 py-2"
              title={t("BizSchoolTeacher_Dashboard_Tahrirlash")}>
              <Pencel color="black" />
              <span className="hidden sm:inline">{t("BizSchoolTeacher_Dashboard_Tahrirlash")}</span>
            </Button>

            <Button
              onClick={() => setDeleteOpen(true)}
              className="flex items-center text-[14px] gap-[6px] duration-300 bg-[#D92D20] text-white hover:bg-[#b71c1c] rounded-lg px-[16px] py-[10px]"
              title={t("BizSchoolTeacher_Dashboard_O'chirish")}>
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
            className={classNumber + classLatter}
          />
        </>
      )}
    </div>
  );
}
