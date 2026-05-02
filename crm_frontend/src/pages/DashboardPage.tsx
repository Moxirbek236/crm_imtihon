import HeaderSearch from "@/components/_dashboard/HeaderSearch";
import MainInfo from "@/components/_dashboard/MainInfo";

export default function DashboardPage() {
  return (
    <div>
      <div className="px-6 min-vh-100">
        <HeaderSearch />
        <MainInfo />
      </div>
    </div>
  );
}
