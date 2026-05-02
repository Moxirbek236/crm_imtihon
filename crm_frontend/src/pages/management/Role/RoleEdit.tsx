import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useGetBranchIdNamesQuery } from "@/features/branchs/branchApi";
import {
  useUpdateRolePermissionMutation,
  useGetSingleRoleByRoleNameQuery,
} from "@/features/role-permission/roleApi";
import {
  CreateRolePermissionSchema,
  type CreateRolePermissionRequest,
} from "@/features/role-permission/role.types";
import { AlertCircle, Pencil } from "lucide-react";
import { COLORS } from "@/lib/constants";
import { ROLE_PERMISSIONS_MAP } from "@/config/roles";
import { useAuth } from "@/contexts/AuthContext";

interface RoleEditProps {
  role: {
    id: number;
    name: string;
    branchId: number;
  };
}

export default function RoleEdit({ role }: RoleEditProps) {
  const [open, setOpen] = useState(false);
  const { status } = useAuth();
  const isPrivateSchool = status === "PRIVATE";

  const getCategoryDisplayName = (category: string): string => {
    switch (category) {
      case "DASHBOARD": return "Asosiy";
      case "TEACHERS": return "O'qituvchilar";
      case "STUDENTS": return "Talabalar";
      case "GROUPS": return "Guruhlar";
      case "CLASS": return "Sinflar";
      case "GIFTS": return "Sovg'alar";
      case "FINANCE": return "Moliya";
      case "MANAGEMENT": return "Boshqarish";
      case "TESTS": return "Testlar";
      default: return category;
    }
  };

  const { data: branches } = useGetBranchIdNamesQuery("ACTIVE");
  const [updateRolePermission, { isLoading }] =
    useUpdateRolePermissionMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fetch full role data when drawer opens
  const { data: roleData, isLoading: isRoleLoading } =
    useGetSingleRoleByRoleNameQuery(
      {
        branchId: role.branchId,
        roleName: role.name,
      },
      {
        skip: !open, // Only fetch when drawer is open
      }
    );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateRolePermissionRequest>({
    resolver: zodResolver(CreateRolePermissionSchema),
    defaultValues: {
      name: "",
      color: "#000000",
      branchIds: [],
      categories: [],
    },
  });

  const selectedBranches = watch("branchIds");
  const selectedColor = watch("color");
  const categories = watch("categories");

  // Populate form when role data is loaded
  useEffect(() => {
    if (roleData?.data) {
      const data = roleData.data;

      // Set basic fields
      setValue("name", data.name || "");
      setValue("color", data.color || "#000000");

      // Set branch IDs (single branch for now, but structure supports multiple)
      setValue("branchIds", data.branchId ? [data.branchId] : []);

      // Transform permissions to categories format
      const transformedCategories = (data.permissions || []).map(
        (perm: any) => ({
          category: perm.category,
          actions: perm.actions || [],
        })
      );

      setValue("categories", transformedCategories);
    }
  }, [roleData, setValue]);

  // Toggle branch
  const toggleBranch = (id: number) => {
    const current = watch("branchIds");
    const newValue = current.includes(id)
      ? current.filter((b) => b !== id)
      : [...current, id];
    setValue("branchIds", newValue);
  };

  // Select all branches
  const selectAllBranches = () => {
    if (selectedBranches.length === branches?.length) {
      setValue("branchIds", []);
    } else {
      setValue("branchIds", branches?.map((b: any) => b.id) || []);
    }
  };

  // Toggle action
  const toggleAction = (category: string, action: string) => {
    const existingCategory = categories.find(
      (cat) => cat.category === category
    );

    if (!existingCategory) {
      setValue("categories", [
        ...categories,
        { category, actions: [action] as any },
      ]);
    } else {
      const hasAction = existingCategory.actions.includes(action as any);
      const filteredActions = existingCategory.actions.filter(
        (a) => a !== action
      );
      const updatedActions = hasAction
        ? filteredActions
        : ([...existingCategory.actions, action] as any);

      if (updatedActions.length === 0) {
        setValue(
          "categories",
          categories.filter((cat) => cat.category !== category)
        );
      } else {
        setValue(
          "categories",
          categories.map((cat) =>
            cat.category === category
              ? { ...cat, actions: updatedActions }
              : cat
          )
        );
      }
    }
  };

  // Get category actions
  const getCategoryActions = (category: string) => {
    return categories.find((cat) => cat.category === category)?.actions || [];
  };

  // --- Toggle all actions in a category ---
  const toggleAllCategoryActions = (category: string) => {
    const categoryPermissions = ROLE_PERMISSIONS_MAP[category];
    if (!categoryPermissions) return;

    const currentActions = getCategoryActions(category);
    const allActions = categoryPermissions.map((p) => p.action);

    // Check if all actions are already selected
    const allSelected = allActions.every((action) =>
      currentActions.includes(action)
    );

    if (allSelected) {
      // Remove all actions from this category
      setValue(
        "categories",
        categories.filter((cat) => cat.category !== category)
      );
    } else {
      // Add all actions to this category
      const updatedCategories = categories.filter(
        (cat) => cat.category !== category
      );
      updatedCategories.push({
        category,
        actions: allActions as any[],
      });
      setValue("categories", updatedCategories);
    }
  };

  // --- Check if all actions in a category are selected ---
  const isCategoryAllSelected = (category: string) => {
    const categoryPermissions = ROLE_PERMISSIONS_MAP[category];
    if (!categoryPermissions || categoryPermissions.length === 0) return false;

    const currentActions = getCategoryActions(category);
    const allActions = categoryPermissions.map((p) => p.action);

    return allActions.every((action) => currentActions.includes(action));
  };

  // --- Check if some (but not all) actions in a category are selected ---
  const isCategorySomeSelected = (category: string) => {
    const categoryPermissions = ROLE_PERMISSIONS_MAP[category];
    if (!categoryPermissions || categoryPermissions.length === 0) return false;

    const currentActions = getCategoryActions(category);
    const allActions = categoryPermissions.map((p) => p.action);

    const hasSome = currentActions.length > 0;
    const hasAll = allActions.every((action) =>
      currentActions.includes(action)
    );

    return hasSome && !hasAll;
  };

  // Submit form
  const onSubmit = async (data: CreateRolePermissionRequest) => {
    try {
      setErrorMessage(null);

      const filteredData: CreateRolePermissionRequest = {
        ...data,
        categories: data.categories
          .filter((cat) => cat.actions.length > 0)
          .map((cat) => ({
            category: cat.category,
            actions: cat.actions,
          })),
      };

      await updateRolePermission({
        id: role.id,
        body: filteredData,
      }).unwrap();
      toast.success("Rol muvaffaqiyatli yangilandi!");
      setOpen(false);
    } catch (error: any) {
      const message =
        error?.data?.message || error?.message || "Xatolik yuz berdi";
      setErrorMessage(message);
      toast.error(message);
    }
  };

  // Handle drawer close
  const handleClose = () => {
    setOpen(false);
    setErrorMessage(null);
    reset();
  };

  return (
    <>
      {/* Edit Button */}
      <button
        onClick={() => setOpen(true)}
        className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
        title="Tahrirlash">
        <Pencil size={16} className="text-gray-600" />
      </button>

      {/* Overlay */}
      {open && (
        <div onClick={handleClose} className="fixed inset-0 z-40 bg-black/20" />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 h-screen w-[400px] bg-white shadow-2xl z-50 transition-all duration-300 ${open ? "right-0" : "-right-[480px]"
          }`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="px-6 pt-5 pb-4 border-b border-gray-200 flex items-start justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Rolni tahrirlash
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-700 text-2xl leading-none">
              ×
            </button>
          </div>

          {/* Content */}
          {isRoleLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-2"></div>
                <p className="text-sm text-gray-500">Yuklanmoqda...</p>
              </div>
            </div>
          ) : (
            <div className="p-6 flex-1 overflow-y-auto space-y-4">
              {/* Nomi */}
              <div>
                <Label>Nomi</Label>
                <Input placeholder="Masalan: ADMIN" {...register("name")} />
                {errors.name && (
                  <p className="text-red-500 text-sm">{errors.name.message}</p>
                )}
              </div>

              {/* Filiallar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Roll mavjud bo'lgan filiallar</Label>
                  <button
                    type="button"
                    onClick={selectAllBranches}
                    className="text-[13px] text-purple-600 hover:underline">
                    Hammasini tanlash
                  </button>
                </div>
                <div className="flex flex-col gap-2 border rounded-md p-3 max-h-[130px] overflow-y-auto">
                  {branches?.map((branch: any) => (
                    <label
                      key={branch.id}
                      className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <Checkbox
                        checked={selectedBranches.includes(branch.id)}
                        onCheckedChange={() => toggleBranch(branch.id)}
                      />
                      {branch.name}
                    </label>
                  ))}
                </div>
                {errors.branchIds && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.branchIds.message}
                  </p>
                )}
              </div>

              {/* Rang tanlash */}
              <div>
                <Label>Rangi</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {COLORS.map((color) => (
                    <div
                      key={color}
                      onClick={() => setValue("color", color)}
                      className={`w-7 h-7 rounded-full cursor-pointer transition-all ${selectedColor === color
                        ? "ring-2 ring-purple-600 ring-offset-2"
                        : "hover:ring-2 hover:ring-gray-300"
                        }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <hr className="my-2" />

              {/* Role Categories + Permissions with Card Checkboxes */}
              <div>
                <Label>Rol imkoniyatlari</Label>
                <div className="space-y-3 mt-3">
                  {Object.entries(ROLE_PERMISSIONS_MAP)
                    .filter(([category]) => {
                      if (isPrivateSchool && category === "GROUPS") return false;
                      if (!isPrivateSchool && category === "CLASS") return false;
                      return true;
                    })
                    .map(([category, permissions]) => {
                      const selectedActions = getCategoryActions(category);
                      const allSelected = isCategoryAllSelected(category);
                      const someSelected = isCategorySomeSelected(category);

                      return (
                        <div
                          key={category}
                          className="border rounded-lg overflow-hidden">
                          {/* Card Header with Checkbox */}
                          <div
                            className="flex items-center gap-3 p-3 border-b bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() => toggleAllCategoryActions(category)}>
                            <Checkbox
                              checked={allSelected}
                              onCheckedChange={() =>
                                toggleAllCategoryActions(category)
                              }
                              onClick={(e) => e.stopPropagation()}
                              className="data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                            />
                            <span className="text-sm font-medium text-gray-800 select-none">
                              {getCategoryDisplayName(category)}
                            </span>
                          </div>

                          {/* Card Content */}
                          <div className="p-3 space-y-2">
                            {permissions.map(({ action, label }) => (
                              <label
                                key={action}
                                className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                                <Checkbox
                                  checked={selectedActions.includes(action)}
                                  onCheckedChange={() =>
                                    toggleAction(category, action)
                                  }
                                />
                                {label}
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    )}
                </div>
              </div>

              {errorMessage && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                  <AlertCircle
                    size={16}
                    className="text-red-500 mt-0.5 flex-shrink-0"
                  />
                  <p className="text-sm text-red-600">{errorMessage}</p>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 sticky bottom-0 bg-white">
                <Button type="button" onClick={handleClose} variant="outline">
                  Bekor qilish
                </Button>
                <Button
                  onClick={handleSubmit(onSubmit)}
                  disabled={isLoading}
                  className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50">
                  {isLoading ? "Saqlanmoqda..." : "Saqlash"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
