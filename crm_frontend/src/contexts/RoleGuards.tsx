import { useSelector } from "react-redux";

export default function RoleGuard({
  roles,
  children,
}: {
  roles: string[];
  children: React.ReactNode;
}) {
  const user = useSelector((state: any) => state.user.profile);

  if (!user) return null;
  if (!roles.includes(user.role)) return null;

  return children;
}
