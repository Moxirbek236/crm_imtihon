import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";
import {
  useGetBranchDashboardInfoPrivateQuery,
  useGetBranchDashboardInfoPrivateTeacherQuery,
} from "@/features/branchs/branchApi";
import { BookOpen, GraduationCap, Gift, Users, UserRoundCheck } from "lucide-react";


export default function CardsSchl() {
  const { branchId, user } = useAuth();
  const isTeacher = user.role === "TEACHER";

  // School/Admin data query
  const {
    data: schoolData,
    isLoading: schoolLoading,
    isSuccess: schoolSuccess,
  } = useGetBranchDashboardInfoPrivateQuery(branchId, {
    skip: !branchId || isTeacher,
  });

  // Teacher data query
  const {
    data: teacherData,
    isLoading: teacherLoading,
    isSuccess: teacherSuccess,
  } = useGetBranchDashboardInfoPrivateTeacherQuery(branchId, {
    skip: !branchId || !isTeacher,
  });

  // Determine loading state
  const isLoading = isTeacher ? teacherLoading : schoolLoading;
  const isSuccess = isTeacher ? teacherSuccess : schoolSuccess;

  // Extract values with correct data structure
  const getCardValues = () => {
    if (!isSuccess) {
      return {
        class: 0,
        subjects: 0,
        activeStudents: 0,
        products: 0,
        teachers: 0,
      };
    }

    if (isTeacher && teacherData) {
      // Teacher API structure: {"success":true,"classes":4,"subjects":0,"coin":14,"gifts":0}
      return {
        class: teacherData.classes || 0,
        subjects: teacherData.subjects || 0,
        activeStudents: teacherData.coin || 0,
        products: teacherData.gifts || 0,
        teachers: 0,
      };
    } else if (!isTeacher && schoolData) {
      // School API structure: {"success":true,"data":{"class":10,"subjects":8,"activeStudents":10,"products":3,"teachers":11}}
      return {
        class: schoolData?.class || 0,
        subjects: schoolData?.subjects || 0,
        activeStudents: schoolData?.activeStudents || 0,
        products: schoolData?.products || 0,
        teachers: schoolData?.teachers || 0,
      };
    }

    return {
      class: 0,
      subjects: 0,
      activeStudents: 0,
      products: 0,
      teachers: 0,
    };
  };

  const values = getCardValues();

  const { t } = useTranslation();
  const cards = [
    {
      icon: <Users className="h-5 w-5" />,
      title: t("SchoolTeacher_Dashboard_Sinflar"),
      number: values.class,
      link: "/classes",
    },
    {
      icon: <BookOpen className="h-5 w-5" />,
      title: t("SchoolTeacher_Dashboard_Fanlar"),
      number: values.subjects,
      link: "/management/subjects",
    },
    {
      icon: <GraduationCap className="h-5 w-5" />,
      title: isTeacher ? t("SchoolTeacher_Dashboard_Coin") : t("SchoolTeacher_Dashboard_Talabalar"),
      number: values.activeStudents,
      link: isTeacher ? "/teacher-coins" : "/students",
    },
    {
      icon: <Gift className="h-5 w-5" />,
      title: t("SchoolTeacher_Dashboard_Sovg'alar"),
      number: values.products,
      link: "/gifts",
    },
  ];

  // Add "O'qituvchilar" only for non-teachers (School admin)
  if (!isTeacher) {
    cards.push({
      icon: <UserRoundCheck className="h-5 w-5" />,
      title: t("SchoolTeacher_Dashboard_O'qituvchilar"),
      number: values.teachers,
      link: "/teachers",
    });
  }

  return (
    <div
      className={`grid gap-2 ${isTeacher ? "grid-cols-4" : "grid-cols-5"} max-[750px]:grid-cols-2`}>
      {cards.map((item, index) => (
        <Link to={item?.link} key={index}>
          <Card className="py-4 middle:py-6 rounded-lg hover:shadow-md transition-all duration-200 hover:scale-[1.02]">
            <CardContent className="flex flex-col items-center justify-center gap-3 h-full p-4">
              {isLoading ? (
                <div className="flex flex-col items-center gap-3 w-full">
                  <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />
                  <div className="w-20 h-4 bg-gray-200 rounded animate-pulse" />
                  <div className="w-12 h-6 bg-gray-200 rounded animate-pulse" />
                </div>
              ) : (
                <>
                  <div className="flex items-center middle:flex-col justify-center gap-2">
                    <div className="text-primary">{item.icon}</div>
                    <h2 className="text-[14px] text-center font-semibold text-gray-800">
                      {item.title}
                    </h2>
                  </div>
                  <p className="text-[22px] text-center font-bold text-gray-900">
                    {item.number}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
