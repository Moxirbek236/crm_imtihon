import DashboardPage from "@/pages/DashboardPage";
import Groups from "@/pages/group/Groups";
import Management from "@/pages/management/Management";
import Course from "@/pages/management/course/Course";
import Room from "@/pages/management/room/Room";
import StudentPage from "@/pages/students/StudentPage";
import TeacherPage from "@/pages/teachers/TeacherPage";
import { type JSX, type ReactNode } from "react";

export interface Permission {
  category: string;
  action: string;
}

export interface RouteConfig {
  name: string;
  path: string;
  component: ReactNode | (() => JSX.Element);
  permission?: Permission;
  permissions?: Permission[];
  requireAll?: boolean;
  children?: RouteConfig[];
  showInSidebar?: boolean;
}

export const routes: RouteConfig[] = [
  { name: "Dashboard", path: "/", component: <DashboardPage />, showInSidebar: true },
  { name: "Teachers", path: "/teachers", component: <TeacherPage />, showInSidebar: true },
  { name: "Students", path: "/students", component: <StudentPage />, showInSidebar: true },
  { name: "Groups", path: "/groups", component: <Groups />, showInSidebar: true },
  {
    name: "Management",
    path: "/management",
    component: <Management />,
    showInSidebar: true,
    children: [
      { name: "Courses", path: "courses", component: <Course />, showInSidebar: true },
      { name: "Rooms", path: "rooms", component: <Room />, showInSidebar: true },
    ],
  },
];

export const hasPermission = () => true;
export const hasPermissions = () => true;
export const canAccessRoute = () => true;
export const getAccessibleRoutes = (): RouteConfig[] =>
  routes.filter((route) => route.showInSidebar);
export const canPerformAction = () => true;
