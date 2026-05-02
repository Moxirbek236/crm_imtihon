// teacherRoutes.js
import CoinTeacherApp from "@/modes/learning-center/apps/teachers/pages/CoinTeacher";
import TeacherDashboard from "@/modes/learning-center/apps/teachers/pages/TeacherDashboard";
import TeacherGroups from "@/modes/learning-center/apps/teachers/pages/TeacherGroups";
import GiftsPurchaseDetail from "@/components/_gifts/GiftsPurchaseDetail";
import GiftsInfo from "@/components/_giftsInfo/GiftsInfo";
import GiftsPage from "@/pages/gifts/GiftsPage";
import Support from "@/pages/Support";
import Profile from "@/pages/Profile";
import TeacherGroupInfo from "@/modes/learning-center/apps/teachers/pages/TeacherGroupInfo";
import TeachersCoins from "@/modes/learning-center/apps/teachers/_components/_coin/TeachersCoins";
import StudentsCoins from "@/modes/learning-center/apps/teachers/_components/_coin/StudentsCoins";
import Students from "@/modes/learning-center/apps/teachers/pages/Students";
import TeacherGroupsArchieve from "@/modes/learning-center/apps/teachers/_components/_groups/TeacherGroupsArchieve";
import UserCoinHistoryPage from "@/modes/learning-center/apps/teachers/_components/_coin/UserCoinHistoryPage";

export const teacherRoutes = [
  {
    name: "teacher dashboard",
    path: "/",
    component: TeacherDashboard,
  },
  {
    name: "Groups",
    path: "/groups",
    component: TeacherGroups,
  },
  {
    name: "Groups Archive",
    path: "/groups/archive",
    component: TeacherGroupsArchieve,
  },
  {
    name: "Group Info",
    path: "/groups/:groupId",
    component: TeacherGroupInfo,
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
    name: "Students",
    path: "/students",
    component: Students,
  },
  {
    name: "Gifts",
    path: "/gifts",
    component: GiftsPage,
  },
  {
    name: "Gifts Detail",
    path: "/gifts/:giftId",
    component: GiftsInfo,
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
