import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useSelector } from "react-redux";

export const ProtectedRoute = ({
  children,
  permission,
  permissions,
  requireAll,
}: any) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useAuth();
  const user = useSelector((state: any) => state.user.profile);
  const loading = useSelector((state: any) => state.user.isLoading); // 'loading' emas 'isLoading'
  const token = useSelector((state: any) => state.auth.accessToken);

  // 1) Loading holatini ko'rsatish
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  // 2) Token bor lekin user yo'q bo'lsa (hali yuklanmagan)
  if (token && !user) {
    return <div className="flex items-center justify-center min-h-screen">
      <div className="text-lg">Yuklanmoqda...</div>
    </div>;
  }

  // 3) Token ham user ham yo'q bo'lsa => login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // // 4) Permission checks...
  // if (permission && !hasPermission(permission.category, permission.action)) {
  //   return <Navigate to="/unauthorized" replace />;
  // }

  // if (permissions) {
  //   if (requireAll && !hasAllPermissions(permissions)) {
  //     return <Navigate to="/unauthorized" replace />;
  //   }
  //   if (!requireAll && !hasAnyPermission(permissions)) {
  //     return <Navigate to="/unauthorized" replace />;
  //   }
  // }

  return children;
};
