// src/routes.tsx - BUTUN FAYLNI ALMASHTIRING
import TeacherPage from "@/pages/teachers/TeacherPage";
import GiftsPage from "@/pages/gifts/GiftsPage";
import StudentPage from "@/pages/students/StudentPage";
import Management from "@/pages/management/Management";
import Room from "@/pages/management/room/Room";
import SendMessage from "@/pages/send_message/SendMessage";
import Settings from "@/pages/Settings";
import Plan from "@/pages/Plan";
import Support from "@/pages/Support";
import Employee from "@/pages/management/Employee/Employee";
import GiftsInfo from "@/components/_giftsInfo/GiftsInfo";
import GiftsPurchaseDetail from "@/components/_gifts/GiftsPurchaseDetail";
import { type JSX, type ReactNode } from "react";
import { RoleActions } from "@/config/roles";
import FinancePage from "@/pages/finance/FinancePage";
import Debtors from "@/components/finance-pages/_debtors/Debtors";
import Salary from "@/components/finance-pages/_salary/Salary";
import TakeMoney from "@/components/finance-pages/_take-off-money/TakeMoney";
import Payments from "@/components/finance-pages/_payments/Payments";
import Expenses from "@/components/finance-pages/_expemses/Expenses";
import SubjectsPage from "@/modes/private-school/apps/pages/SubjectsPage";
import ClassesPage from "@/modes/private-school/apps/pages/ClassesPage";
import LessonSchedulePage from "@/modes/private-school/apps/pages/LessonSchedulePage";
import TeachersProfileSchl from "@/modes/private-school/apps/_components/teachers/TeacherProfileSchl";
import ClassDetail from "@/modes/private-school/apps/pages/ClassDetail";
import StudentProfileSchl from "@/modes/private-school/apps/pages/StudentProfileSchl";
import DashboardPrivate from "@/modes/private-school/apps/_components/common/DashboardPrivate";
import Profile from "@/pages/Profile";
import TeachersCoins from "@/modes/learning-center/apps/teachers/_components/_coin/TeachersCoins";
import StudentsCoins from "@/modes/learning-center/apps/teachers/_components/_coin/StudentsCoins";
import EmployeeProfile from "@/components/management-pages/_employees/EmployeeProfile";

export interface Permission {
  category: string;
  action: RoleActions;
}

export interface RouteConfig {
  name: string;
  path: string;
  component: ReactNode;
  permission?: Permission;
  permissions?: Permission[];
  requireAll?: boolean;
  children?: RouteConfig[];
  showInSidebar?: boolean;
}

export const schoolRoutes: RouteConfig[] = [
  {
    name: "Dashboard",
    path: "/",
    component: <DashboardPrivate />,
    permission: { category: "DASHBOARD", action: RoleActions.READ },
    showInSidebar: true,
  },
  {
    name: "Teachers",
    path: "/teachers",
    component: <TeacherPage />,
    permission: { category: "TEACHERS", action: RoleActions.READ },
    showInSidebar: true,
  },
  {
    name: "Teachers Profile",
    path: "/teachers/:teacherId",
    component: <TeachersProfileSchl />,
    permission: { category: "TEACHERS", action: RoleActions.READ },
    showInSidebar: false,
  },
  {
    name: "Students",
    path: "/students",
    component: <StudentPage />,
    permission: { category: "STUDENTS", action: RoleActions.READ },
    showInSidebar: true,
  },
  {
    name: "Students Detail",
    path: "/students/:studentId",
    component: <StudentProfileSchl />,
    permission: { category: "STUDENTS", action: RoleActions.READ },
    showInSidebar: false,
  },
  {
    name: "Classes",
    path: "/classes",
    component: <ClassesPage />,
    permission: { category: "CLASSES", action: RoleActions.READ },
    showInSidebar: true,
  },
  {
    name: "Class Info",
    path: "/classes/:classId",
    component: <ClassDetail />,
    permission: { category: "CLASSES", action: RoleActions.READ },
    showInSidebar: false,
  },

  {
    name: "Test",
    path: "/test",
    component: <h1>Test</h1>,
    permission: { category: "TESTS", action: RoleActions.READ },
    showInSidebar: true,
  },
  {
    name: "Gifts",
    path: "/gifts",
    component: <GiftsPage />,
    permission: { category: "GIFTS", action: RoleActions.READ },
    showInSidebar: true,
  },
  {
    name: "Gifts Detail",
    path: "/gifts/:giftId",
    component: <GiftsInfo />,
    permission: { category: "GIFTS", action: RoleActions.READ },
    showInSidebar: false,
  },
  {
    name: "Gifts Purchase History",
    path: "/gifts/purchases-history/:id",
    component: <GiftsPurchaseDetail />,
    permission: { category: "GIFTS", action: RoleActions.READ },
    showInSidebar: false,
  },
  {
    name: "Plans",
    path: "/billing-plans",
    component: <Plan />,
    showInSidebar: true,
  },
  {
    name: "Settings",
    path: "/settings",
    component: <Settings />,
    showInSidebar: true,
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
  {
    name: "Teacher Coins",
    path: "/teacher-coins/:teacherId",
    component: <TeachersCoins />,
  },
  {
    name: "Student Coins",
    path: "/teacher-coins/student-coins/:studentId",
    component: <StudentsCoins />,
  },
  {
    name: "SingleEmployee",
    path: "/management/employee/:employeeId",
    component: <EmployeeProfile />,
    permission: { category: "MANAGEMENT", action: RoleActions.READ },
    showInSidebar: false,
  },
  {
    name: "Management",
    path: "/management",
    component: <Management />,
    permission: { category: "MANAGEMENT", action: RoleActions.READ },
    showInSidebar: true,
    children: [
      {
        name: "Rooms",
        path: "rooms",
        component: <Room />,
        permission: { category: "MANAGEMENT", action: RoleActions.READ },
        showInSidebar: true,
      },
      {
        name: "Subjects",
        path: "subjects",
        component: <SubjectsPage />,
        permission: { category: "MANAGEMENT", action: RoleActions.READ },
        showInSidebar: true,
      },
      {
        name: "Employees",
        path: "employee",
        component: <Employee />,
        permission: { category: "MANAGEMENT", action: RoleActions.READ },
        showInSidebar: true,
      },
      {
        name: "Send Message",
        path: "send-message",
        component: <SendMessage />,
        permission: { category: "MANAGEMENT", action: RoleActions.EDIT },
        showInSidebar: true,
      },
      {
        name: "Manage Schedule",
        path: "manage-schedule",
        component: <LessonSchedulePage />,
        permission: { category: "MANAGEMENT", action: RoleActions.EDIT },
        showInSidebar: true,
      },
    ],
  },
];

// --- Helper: Check Permission ---
export const hasPermission = (
  userPermissions: Permission[],
  requiredPermission: Permission
): boolean => {
  return userPermissions.some(
    (p) =>
      p.category === requiredPermission.category &&
      p.action === requiredPermission.action
  );
};

// --- Helper: Check Multiple Permissions ---
export const hasPermissions = (
  userPermissions: Permission[],
  requiredPermissions: Permission[],
  requireAll: boolean = false
): boolean => {
  if (requireAll) {
    return requiredPermissions.every((req) =>
      hasPermission(userPermissions, req)
    );
  } else {
    return requiredPermissions.some((req) =>
      hasPermission(userPermissions, req)
    );
  }
};

// --- Route Access Check ---
export const canAccessRoute = (
  route: RouteConfig,
  userPermissions: Permission[]
): boolean => {
  // Agar hech qanday cheklov bo'lmasa, ruxsat beriladi
  if (!route.permission && !route.permissions) {
    return true;
  }

  // Bitta permission tekshiruvi
  if (route.permission) {
    return hasPermission(userPermissions, route.permission);
  }

  // Ko'p permissionlar tekshiruvi
  if (route.permissions) {
    return hasPermissions(
      userPermissions,
      route.permissions,
      route.requireAll || false
    );
  }

  return true;
};

// --- Get Accessible Routes ---
export const getAccessibleRoutes = (
  userPermissions: Permission[]
): RouteConfig[] => {
  return schoolRoutes
    .filter((route) => {
      if (!route.showInSidebar) return false;
      return canAccessRoute(route, userPermissions);
    })
    .map((route) => {
      if (route.children) {
        return {
          ...route,
          children: route.children.filter((child) => {
            if (!child.showInSidebar) return false;
            return canAccessRoute(child, userPermissions);
          }),
        };
      }
      return route;
    });
};

// --- Check Specific Action Permission ---
export const canPerformAction = (
  userPermissions: Permission[],
  category: string,
  action: RoleActions
): boolean => {
  return hasPermission(userPermissions, { category, action });
};
