import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import type { RootState } from "@/app/store";
import { useGetRolePermissionsByBranchQuery } from "@/features/role-permission/roleApi";
import Loading from "@/components/ui/Loading";
import RoleCreate from "./RoleCreate";
import RoleCardList from "./RoleCardList";
import { useLocation } from "react-router-dom";
import { RefreshCw } from "lucide-react";

export default function Role() {
  const [status] = useState<"ACTIVE" | "INACTIVE">("ACTIVE");
  const dispatch = useDispatch();
  const location = useLocation();
  const isActivePath = location.pathname.endsWith("/role");

  const branchId = useSelector((state: RootState) => state.branch.branchId);

  // 🔹 Tanlangan filialdagi rollarni olish - faqat aktiv tabda
  const {
    data: rolesData,
    isLoading: isRolesLoading,
    refetch: refetchRoles,
  } = useGetRolePermissionsByBranchQuery(branchId!, {
    skip: !branchId || !isActivePath,
  });

  // ✅ Har doim array shakliga keltiramiz
  const roles = Array.isArray(rolesData?.data)
    ? rolesData.data
    : rolesData?.data
    ? [rolesData.data]
    : [];

  // Qayta yuklash funksiyasi
  const handleRefresh = () => {
    refetchRoles();
  };

  if (isRolesLoading) return <Loading />;

  return (
    <div className="bg-white rounded-[10px] p-[24px] shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-[18px]">
        <div className="flex items-center gap-3">
          <h2 className="text-[18px] text-[#101828] font-[600]">Rollar</h2>
          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
            title="Qayta yuklash"
          >
            <RefreshCw size={16} />
          </button>
        </div>
        {branchId && <RoleCreate />}
      </div>

      <div className="mt-6">
        <RoleCardList roles={roles} />
      </div>
    </div>
  );
}
