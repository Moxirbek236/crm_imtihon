import { Card, CardContent } from "@/components/ui/card";
import {
  DebtorStiker,
  GroupsStiker,
  outStiker,
  PaymentStiker,
  TeacherStiker,
  TestlessonStiker,
} from "../../assets";
import { useGetBranchDashboardInfoQuery } from "@/features/branchs/branchApi";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  Users2,
  CreditCard,
  AlertTriangle,
  Snowflake,
  Archive,
  GraduationCap,
  UserCheck,
  Wallet,
  Clock,
  FolderArchive,
  AlertCircle,
} from "lucide-react";
import { useTranslation } from "react-i18next";

// Skeleton loader component
function CardsSkeleton() {
  return (
    <div className="grid grid-cols-1 min-[500px]:grid-cols-2 min-[768px]:grid-cols-3 min-[1024px]:grid-cols-6 gap-2">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card
          key={index}
          className="py-4 min-[1024px]:py-5 rounded-lg hover:shadow-md transition"
        >
          <CardContent className="flex flex-col items-center justify-center gap-3 h-full">
            <div className="flex items-center min-[1024px]:flex-col justify-center gap-2">
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-7 w-10" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function Cards() {
  const { t } = useTranslation();
  const { branchId } = useAuth();
  const { data, isLoading } = useGetBranchDashboardInfoQuery(branchId, {
    skip: !branchId, // Wait for branchId to be available
  });

  // Show skeleton while waiting for branchId or data loading
  if (!branchId || isLoading) {
    return <CardsSkeleton />;
  }

  // 🔹 Dashboard'dan kelayotgan ma'lumotlar
  const dashboard = data || {
    students: 0,
    groups: 0,
    leftStudents: 0,
    freezeStudents: 0,
    allPaments: 0,
    debtorCount: 0,
  };

  const cards = [
    // {
    //   icon: StudentStiker,
    //   title: "Faol lidlar",
    //   number: 4, // Hozircha statik
    //   link: "/leads",
    // },
    {
      icon: <GraduationCap className="h-6 w-6" />,
      title: t("Faol talabalar"),
      number: dashboard.students ?? 0,
      link: "/students",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      icon: <Users2 className="h-6 w-6" />,
      title: t("Guruhlar"),
      number: dashboard.groups ?? 0,
      link: "/groups",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      icon: <Snowflake className="h-6 w-6" />,
      title: t("Muzlatilganlar"),
      number: dashboard.freezeStudents ?? 0, // Statik
      link: "/students",
      color: "text-cyan-600",
      bgColor: "bg-cyan-50",
    },
    {
      icon: <Archive className="h-6 w-6" />,
      title: t("Arxivdagilar"),
      number: dashboard.leftStudents ?? 0,
      link: "/students",
      color: "text-gray-600",
      bgColor: "bg-gray-50",
    },
    // {
    //   icon: TimeStiker,
    //   title: "Sinovdan keyin ketdi",
    //   number: 1, // Statik
    //   link: "/after-test",
    // },
  ];

  return (
    <div className="grid grid-cols-1 min-[500px]:grid-cols-2 min-[768px]:grid-cols-3 min-[1024px]:grid-cols-6 gap-2">
      {cards.map((item, index) => (
        <Link to={item?.link} key={index} className="block">
          <Card className="py-3 min-[500px]:py-4 min-[1024px]:py-5 rounded-lg hover:shadow-md transition h-full">
            <CardContent className="flex flex-row min-[500px]:flex-col items-center justify-between min-[500px]:justify-center gap-2 min-[1024px]:gap-3 h-full px-4">
              <div className="flex items-center min-[1024px]:flex-col justify-center gap-2">
                <p className="text-primary">{item.icon}</p>
                <h2 className="text-[13px] min-[1024px]:text-[14px] text-center font-semibold text-[#181D27]">
                  {item.title}
                </h2>
              </div>
              <p className="text-[20px] min-[1024px]:text-[22px] text-center font-bold text-[#181D27]">
                {item.number}
              </p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
