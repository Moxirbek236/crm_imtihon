import { Card, CardContent } from "@/components/ui/card";
import { GroupsStiker, outStiker, StudentStiker, TimeStiker } from "@/assets";
import { useGetTeacherInfoQuery } from "@/features/teacher/teacherApi";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";
import {
  Users2,
  Gift,
  Coins,
  UserCheck,
  UserX,
  Snowflake,
  Users,
  CircleDollarSign,
  UserMinus,
  Clock,
  Package,
} from "lucide-react";
export default function TeacherCards() {
  const { branchId } = useAuth();
  const { t } = useTranslation();
  const { data, isLoading } = useGetTeacherInfoQuery(Number(branchId), { skip: !branchId });

  // API dan kelgan ma’lumotni xavfsiz ajratamiz
  const dashboard = data?.data || {
    groupCount: 0,
    activeStudent: 0,
    inActiveStudentCount: 0,
  };

  const cards = [
    {
      icon: <Users2 className="h-6 w-6" />,
      title: t("CenterTeacher_Dashboard_Guruhlar"),
      number: dashboard.groupCount ?? 0, // API'dan
      link: "/groups",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      icon: <Gift className="h-6 w-6" />,
      title: t("CenterTeacher_Dashboard_Sovg'alar"),
      number: 0, // Statik
      link: "/gifts",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      icon: <Coins className="h-6 w-6" />,
      title: t("CenterTeacher_Dashboard_Coinlar"),
      number: 0, // Statik
      link: "/teacher-coins",
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
    {
      icon: <UserCheck className="h-6 w-6" />,
      title: t("CenterTeacher_Dashboard_Faol o'quvchilar"),
      number: dashboard.activeStudent ?? 0, // API'dan
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      icon: <UserX className="h-6 w-6" />,
      title: t("CenterTeacher_Dashboard_Tark etganlar"),
      number: dashboard.inActiveStudentCount ?? 0, // API'dan
      color: "text-red-600",
      bgColor: "bg-red-50",
    },
    {
      icon: <Snowflake className="h-6 w-6" />,
      title: t("CenterTeacher_Dashboard_Muzlatilgan"),
      number: 0, // Statik
      color: "text-cyan-600",
      bgColor: "bg-cyan-50",
    },
  ];
  if (isLoading)
    return (
      <div className="text-center py-8 text-gray-500">
        {t("CenterTeacher_Dashboard_Ma'lumotlar yuklanmoqda...")}
      </div>
    );

  return (
    <div className="grid grid-cols-6 gap-2 max-[1086px]:grid-cols-4 max-[840px]:grid-cols-1">
      {cards.map((item, index) => (
        <Link to={item.link} key={index}>
          <Card className="px-0 rounded-lg hover:shadow-md transition w-full">
            <CardContent className="flex px-6 md:px-2 flex-row md:flex-col gap-4 items-center justify-center md:h-[116px]">
              <div className="flex items-center middle:flex-col justify-center gap-2">
                <p
                  className={`text-gray-700 ${isLoading ? "" : "text-primary"}`}>
                  {item.icon}
                </p>
                <h2 className="text-[14px] text-center font-semibold text-[#181D27]">
                  {item.title}
                </h2>
              </div>
              <p className="text-[24px] w-full text-right md:text-center font-bold text-[#181D27]">
                {item.number}
              </p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
