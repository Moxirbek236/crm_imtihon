import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import { useGetAllPermissionOfUserQuery } from "@/features/role-permission/roleApi";
import type { RoleActions } from "@/config/roles";
import { STATIC_ROLES } from "@/config/roles";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

export interface User {
  id: number;
  name: string;
  role: string;
  photo?: string;
  phone?: string;
  email?: string;
  status?: string;
  birthDay?: string;
  remainingDays?: number;
}

interface PermissionCategory {
  category: string;
  actions: RoleActions[];
}

interface AuthContextType {
  userId: number | null;
  user: User | null;
  role: string | null;
  branchId: number | null;

  status: string | null;
  initialLoading: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  login: (token: string) => void;
  logout: () => void;
  hasPermission: (category: string, action: RoleActions) => boolean;
  hasRole: (roles: string | string[]) => boolean;
  hasAnyPermission: (checks: [string, RoleActions][]) => boolean;
  hasAllPermissions: (checks: [string, RoleActions][]) => boolean;
  permissions: PermissionCategory[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("accessToken"),
  );

  // Redux'dan profil olish - ProfileLoader orqali yuklanadi
  const userProfile = useSelector((state: any) => state.user.profile);
  const isLoadingUser = useSelector((state: any) => state.user.isLoading);

  const role = userProfile?.role || null;
  const userId = userProfile?.id || null;
  const branchId =
    useSelector((state: any) => state.branch.branchId) || userProfile?.branchId;
  const status = userProfile?.status || null;

  const { data: permissionResponse, isLoading: isLoadingPermissions } =
    useGetAllPermissionOfUserQuery(branchId!, {
      skip:
        !token ||
        !branchId ||
        (role ? Object.values(STATIC_ROLES).includes(role) : true),
    });

  // initialLoading - token yo'q yoki profil yuklangach false bo'ladi
  const initialLoading = token ? isLoadingUser : false;

  // Normalize permissions
  const permissionData: PermissionCategory[] = useMemo(() => {
    return Array.isArray(permissionResponse?.data)
      ? permissionResponse.data
          .filter((i: any) => i.category && i.actions?.length)
          .map((i: any) => ({
            category: i.category,
            actions: i.actions,
          }))
      : [];
  }, [permissionResponse?.data]);

  // Normalize user data
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (userProfile) {
      const u = {
        id: userProfile.id,
        name: userProfile.fullname,
        role: userProfile.role,
        email: userProfile.email,
        phone: userProfile.phone,
        photo: userProfile.photo,
        status: userProfile.status,
        remainingDays: Number(userProfile.remainingDays ?? 0),
      };
      setUser(u);
    } else {
      setUser(null);
    }
  }, [userProfile]);

  // Token o'zgarishini kuzatish
  useEffect(() => {
    const currentToken = localStorage.getItem("accessToken");
    if (currentToken !== token) {
      setToken(currentToken);
    }
  }, [token]);

  const login = (accessToken: string) => {
    localStorage.setItem("accessToken", accessToken);
    setToken(accessToken);
    navigate("/");
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.clear();
    navigate("/login");
  };

  // Permission function
  const hasPermission = useMemo(() => {
    return (category: string, action: RoleActions): boolean => {
      if (role === STATIC_ROLES.ADMIN || role === STATIC_ROLES.SUPER_ADMIN) {
        return true;
      }

      const found = permissionData.find(
        (p) => p.category.toUpperCase() === category.toUpperCase(),
      );

      return found?.actions.includes(action) ?? false;
    };
  }, [role, permissionData]);

  const hasRole = (roles: string | string[]): boolean => {
    if (!role) return false;
    const r = role.toLowerCase();
    return Array.isArray(roles)
      ? roles.some((i) => i.toLowerCase() === r)
      : roles.toLowerCase() === r;
  };

  const isLoading = isLoadingUser || isLoadingPermissions;

  const contextValue = useMemo(
    () => ({
      userId,
      user,
      role,
      branchId,
      status,
      initialLoading,
      isLoading,
      setUser,
      login,
      logout,
      hasPermission,
      hasRole,
      hasAnyPermission: (checks: [string, RoleActions][]) =>
        checks.some(([c, a]) => hasPermission(c, a)),
      hasAllPermissions: (checks: [string, RoleActions][]) =>
        checks.every(([c, a]) => hasPermission(c, a)),
      permissions: permissionData,
    }),
    [
      user,
      role,
      branchId,
      status,
      initialLoading,
      isLoading,
      hasPermission,
      permissionData,
    ],
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
