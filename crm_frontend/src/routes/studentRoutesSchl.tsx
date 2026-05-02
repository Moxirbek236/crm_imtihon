// teacherRoutes.js
import GiftsPurchaseDetail from "@/components/_gifts/GiftsPurchaseDetail";
import GiftsPage from "@/pages/gifts/GiftsPage";
import Support from "@/pages/Support";
import Profile from "@/pages/Profile";
import DashboardStudent from "@/components/student-app/DashbaordStudent";
import SchoolRatingPage from "@/modes/private-school/apps/studentApp/pages/SchoolRatingPage";
import StudentDetailSchool from "@/modes/private-school/apps/studentApp/StudentDetailSchool";
import SchoolCoinPage from "@/modes/private-school/apps/studentApp/pages/SchoolCoinPage";
import CoinTeacherApp from "@/modes/learning-center/apps/teachers/pages/CoinTeacher";
import UserCoinHistoryPage from "@/modes/learning-center/apps/teachers/_components/_coin/UserCoinHistoryPage";

export const studentRoutesSchl = [
  {
    name: "student dashboard",
    path: "/",
    component: DashboardStudent,
  },
  {
    name: "Rating",
    path: "/rating",
    component: SchoolRatingPage,
  },
  {
    name: "Rating History",
    path: "/rating/history/:userId",
    component: <UserCoinHistoryPage />,
  },
  {
    name: "About me",
    path: "/about-student",
    component: StudentDetailSchool,
  },
  {
    name: "Gifts",
    path: "/gifts",
    component: GiftsPage,
  },
  {
    name: "Gifts Purchase History",
    path: "/gifts/purchases-history/:id",
    component: GiftsPurchaseDetail,
  },
  {
    name: "Coins",
    path: "/my-coin",
    component: SchoolCoinPage,
  },
  // {
  //   name: "Test Page",
  //   path: "/test",
  //   component: <div>Test Page</div>,
  // },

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
