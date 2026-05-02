// teacherRoutes.js
import GiftsPurchaseDetail from "@/components/_gifts/GiftsPurchaseDetail";
import GiftsPage from "@/pages/gifts/GiftsPage";
import Support from "@/pages/Support";
import Profile from "@/pages/Profile";
import DashboardStudent from "@/components/student-app/DashbaordStudent";
import Payments from "@/components/student-app/PaymentsStudent";
import StudentDetail from "@/components/student-app/StudentDetail";
import CoinTeacherApp from "@/modes/learning-center/apps/teachers/pages/CoinTeacher";
import CoinHistoryStudent from "@/components/student-app/CoinHistoryStudent";
import StudentPaymentInformation from "@/components/student-app/student-payments/StudentPaymentInformation";
import PaymentsStudent from "@/components/student-app/PaymentsStudent";
import PaymentStudent from "@/components/student-app/PaymentsStudent";
import StudentsCoins from "@/modes/learning-center/apps/teachers/_components/_coin/StudentsCoins";

export const studentRoutes = [
  {
    name: "student dashboard",
    path: "/",
    component: DashboardStudent,
  },
  {
    name: "Payments",
    path: "/payments",
    component: StudentPaymentInformation,
  },
  {
    name: "Payments",
    path: "/payments/:studentId/:groupId",
    component: PaymentStudent,
  },
  {
    name: "About me",
    path: "/about-student",
    component: StudentDetail,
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
    component: CoinHistoryStudent,
  },
  {
    name: "Student Coins",
    path: "/teacher-coins/student-coins/:studentId",
    component: StudentsCoins,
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
