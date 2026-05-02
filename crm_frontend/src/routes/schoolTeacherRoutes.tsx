// teacherRoutes.js
import CoinTeacherApp from "@/modes/learning-center/apps/teachers/pages/CoinTeacher";
// import TeacherDashboard from "@/modes/learning-center/apps/teachers/pages/TeacherDashboard";
import TeachersCoins from "@/modes/learning-center/apps/teachers/_components/_coin/TeachersCoins";
import StudentsCoins from "@/modes/learning-center/apps/teachers/_components/_coin/StudentsCoins";
import UserCoinHistoryPage from "@/modes/learning-center/apps/teachers/_components/_coin/UserCoinHistoryPage";
import GiftsPage from "@/pages/gifts/GiftsPage";
import TeacherClassesPage from "@/modes/private-school/apps/teacherApp/pages/TeacherClassesPage";
import TeacherClassDetail from "@/modes/private-school/apps/teacherApp/pages/TeacherClassDetail";
import Profile from "@/pages/Profile";
import Support from "@/pages/Support";
import DashboardPrivate from "@/modes/private-school/apps/_components/common/DashboardPrivate";

export const schoolTeacherRoutes = [
  {
    name: "teacher dashboard",
    path: "/",
    component: DashboardPrivate,
  },
  {
    name: "Classes",
    path: "/classes",
    component: TeacherClassesPage,
  },
  {
    name: "Class Detail",
    path: "/classes/:classId",
    component: TeacherClassDetail,
  },
  {
    name: "Coins",
    path: "/teacher-coins",
    component: CoinTeacherApp,
  },
  {
    name: "Teacher Coins",
    path: "/teacher-coins/:teacherId",
    component: TeachersCoins,
  },
  {
    name: "Student Coins",
    path: "/teacher-coins/student-coins/:studentId",
    component: StudentsCoins,
  },
  {
    name: "User Coin History",
    path: "/teacher-coins/user-history/:userId",
    component: UserCoinHistoryPage,
  },
  {
    name: "Gifts",
    path: "/gifts",
    component: GiftsPage,
  },
  {
    name: "Test Page",
    path: "/test",
    component: <div>Test Page</div>,
  },

  {
    name: "Profile",
    path: "/profile",
    component: <Profile />,
    showInSidebar: true,
  },
  {
    name: "Support",
    path: "/support",
    component: <Support />,
    showInSidebar: true,
  },
];
