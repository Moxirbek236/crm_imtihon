import HeaderSearch from "@/components/_dashboard/HeaderSearch";
import MainInfo from "@/components/_dashboard/MainInfo";
import { useGetProfileQuery } from "@/features/user/userApi";
import MainInfoSchl from "./MainInfoSchl";

export default function DashboardPrivate() {
  return (
    <div>
      <div className="px-6  min-vh-100">
        <HeaderSearch />

        <MainInfoSchl />
      </div>
    </div>
  );
}
