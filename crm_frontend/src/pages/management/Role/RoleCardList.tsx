import RoleEdit from "./RoleEdit";

interface RoleCardListProps {
  roles: any[];
  branchId: number;
}

export default function RoleCardList({ roles, branchId }: RoleCardListProps) {
  if (!roles || roles.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500">
        <p className="text-sm">Hozircha rollar mavjud emas</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {roles.map((role) => (
        <div
          key={role.id}
          className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: role.color || "#000000" }}
              />
              <h3 className="text-base font-semibold text-gray-900">
                {role.name}
              </h3>
            </div>
            <RoleEdit
              role={{
                id: role.id,
                name: role.name,
                branchId: branchId,
              }}
            />
          </div>

          {/* Permissions Summary */}
          <div className="space-y-2">
            {role.permissions && role.permissions.length > 0 ? (
              <div className="text-xs text-gray-600">
                <p className="font-medium mb-1">Ruxsatlar:</p>
                <ul className="list-disc list-inside space-y-0.5">
                  {role.permissions
                    .slice(0, 3)
                    .map((perm: any, idx: number) => (
                      <li key={idx}>
                        {perm.category} ({perm.actions.length} ta)
                      </li>
                    ))}
                  {role.permissions.length > 3 && (
                    <li className="text-purple-600">
                      +{role.permissions.length - 3} ta ko'proq
                    </li>
                  )}
                </ul>
              </div>
            ) : (
              // <p className="text-xs text-gray-400">Ruxsatlar yo'q</p>
              ""
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
