import { Outlet } from "react-router-dom";

export default function AppLayout() {
  return (
    <div className="relative min-h-screen">
      <Outlet />
    </div>
  );
}
