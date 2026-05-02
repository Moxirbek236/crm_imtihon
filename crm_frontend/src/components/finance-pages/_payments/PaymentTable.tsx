import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Trash2, ChevronLeft, ChevronRight, MessageSquare } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  useDeletePaymentMutation,
  useAddCommentMutation,
} from "@/features/payment/paymentApi";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

interface PaymentsTableProps {
  payments: any[];
  paymentsLoading?: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

function formatDateTime(iso) {
  if (!iso) return { date: "-", time: "" };
  try {
    const d = new Date(iso);
    const date = format(d, "dd LLL yyyy");
    const time = format(d, "HH:mm");
    return { date, time };
  } catch {
    return { date: iso, time: "" };
  }
}

function methodLabel(method) {
  if (!method) return "-";
  switch (method.toUpperCase()) {
    case "CARD":
      return "Plastik karta";
    case "CASH":
    case "NAQT":
      return "Naqt";
    case "TRANSFER":
      return "O'tkazma";
    case "PAYME":
      return "Payme";
    case "CLICK":
      return "Click";
    default:
      return method;
  }
}

const generatePageNumbers = (currentPage, totalPages) => {
  const pages = [];

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    if (currentPage <= 4) {
      for (let i = 1; i <= 5; i++) {
        pages.push(i);
      }
      pages.push("...");
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 3) {
      pages.push(1);
      pages.push("...");
      for (let i = totalPages - 4; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      pages.push("...");
      pages.push(currentPage - 1);
      pages.push(currentPage);
      pages.push(currentPage + 1);
      pages.push("...");
      pages.push(totalPages);
    }
  }

  return pages;
};

export default function PaymentsTable({
  payments,
  paymentsLoading,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaymentsTableProps) {
  const { branchId } = useAuth();
  const { t } = useTranslation();
  const [paymentToDelete, setPaymentToDelete] = useState<any>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [paymentToComment, setPaymentToComment] = useState<any>(null);
  const [commentText, setCommentText] = useState("");
  const [viewCommentModalOpen, setViewCommentModalOpen] = useState(false);
  const [paymentToViewComment, setPaymentToViewComment] = useState<any>(null);
  const [addComment, { isLoading: isAddingComment }] = useAddCommentMutation();
  const [deletePayment, { isLoading: isDeleting }] = useDeletePaymentMutation();
  const [deleteReason, setDeleteReason] = useState("");

  const pageNumbers = generatePageNumbers(currentPage, totalPages);

  const handleDeleteClick = (payment: any) => {
    setPaymentToDelete(payment);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (paymentToDelete && paymentToDelete.id && branchId) {
      if (!deleteReason.trim()) {
        toast.error(t("FinanceTableDeleteError"));
        return;
      }

      try {
        await deletePayment({
          id: paymentToDelete.id,
          branchId: Number(branchId),
          description: deleteReason,
        }).unwrap();
        toast.success(t("FinanceTableTo'lovo'chirildi"));
        setDeleteModalOpen(false);
        setPaymentToDelete(null);
        setDeleteReason("");
      } catch (error) {
        console.error("Error deleting payment:", error);
        toast.error(t("FinanceTableTo'lovo'chirilmadi"));
      }
    }
  };

  const handleCancelDelete = () => {
    setDeleteModalOpen(false);
    setPaymentToDelete(null);
    setDeleteReason("");
  };

  const handleViewComment = (payment: any) => {
    setPaymentToViewComment(payment);
    setViewCommentModalOpen(true);
  };

  const handleCommentClick = (payment: any) => {
    setPaymentToComment(payment);
    // Set the existing comment as default value, or empty string if no comment
    setCommentText(payment.description || "");
    setCommentModalOpen(true);
  };
  const handleSaveComment = async () => {
    if (paymentToComment && branchId) {
      try {
        const commentData = {
          text: commentText,
          studentId: paymentToComment.student?.id || 0,
        };

        await addComment({ branchId, ...commentData }).unwrap();

        // Close modal and reset state
        setCommentModalOpen(false);
        setPaymentToComment(null);
        setCommentText("");

        // You might want to refresh the payments list here or show a success message
      } catch (error) {
        console.error("Error adding comment:", error);
        // You might want to show an error toast here
      }
    }
  };

  const handleCancelComment = () => {
    setCommentModalOpen(false);
    setPaymentToComment(null);
    setCommentText("");
  };

  return (
    <Card className="bg-gray-100">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{t("FinanceTableTo'lovlar")}</CardTitle>
        <div className="text-sm text-gray-500">
          {t("FinanceTableTotal")} {totalItems} ta | {t("FinanceTablePage")}{" "}
          {currentPage}/{totalPages}
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto bg-white rounded-2xl shadow-sm border border-gray-100">
          <table
            className="min-w-full w-full border-separate"
            style={{ borderSpacing: "0 12px" }}
          >
            <thead>
              <tr className="text-left text-sm text-muted-foreground border-b border-gray-100 uppercase tracking-wider">
                <th className="pl-6 pr-4 py-4 text-[11px] font-semibold text-gray-500 whitespace-nowrap w-[1%]">
                  {t("FinanceTableTo'lovSanasi")}
                </th>
                <th className="px-4 py-4 text-[11px] font-semibold text-gray-500 whitespace-nowrap w-[20%]">
                  {t("FinanceTableIsm")}
                </th>
                <th className="px-4 py-4 text-[11px] font-semibold text-gray-500 whitespace-nowrap w-[15%]">
                  {t("FinanceTableMiqdorVaUsul")}
                </th>
                <th className="px-4 py-4 text-[11px] font-semibold text-gray-500 whitespace-nowrap w-[10%]">
                  {t("FinanceTableTo'lovOyi")}
                </th>
                <th className="px-4 py-4 text-[11px] font-semibold text-gray-500 whitespace-nowrap w-[20%]">
                  {t("FinanceTableGuruh")}{" "}
                </th>
                <th className="px-4 py-4 text-[11px] font-semibold text-gray-500 whitespace-nowrap w-[20%]">
                  {t("FinanceTableXodim")}
                </th>
                <th className="px-4 py-4 text-[11px] font-semibold text-gray-500 whitespace-nowrap w-[1%]">
                  {t("FinanceTableIzoh")}
                </th>
                <th className="pr-6 pl-4 py-4 text-right text-[11px] font-semibold text-gray-500 whitespace-nowrap w-[1%]">
                  {t("FinanceTableAmallar")}
                </th>
              </tr>
            </thead>

            <tbody>
              {paymentsLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-sm text-muted-foreground"
                  >
                    {t("FinanceTableYuklanmoqda")}
                  </td>
                </tr>
              ) : !payments || payments.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-sm text-muted-foreground"
                  >
                    {t("FinanceTableHechQandayTo'lovTopilmadi")}
                  </td>
                </tr>
              ) : (
                payments.map((p) => {
                  const paymentDateTime = formatDateTime(p.paymentDate);
                  const createdAtDateTime = formatDateTime(p.createdAt);
                  const paidMonth = p.month?.name_uz ?? "-";
                  const studentName = p.student?.fullname ?? "-";
                  const teacherName = p.teacher?.fullname ?? "-";
                  const groupName = p.group?.name ?? "-";
                  const adminName = p.admin?.name ?? "-";

                  return (
                    <tr
                      key={p.id}
                      className="bg-white align-top transition-shadow hover:shadow-md"
                      style={{
                        boxShadow: "0 1px 0 0 rgba(229,231,235,1) inset",
                      }}
                    >
                      <td className="pl-6 pr-4 py-4 align-top whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-800">
                          {paymentDateTime.date}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {paymentDateTime.time}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top min-w-[150px]">
                        <div className="flex items-center">
                          {p.student?.id ? (
                            <Link
                              to={`/students/${p.student.id}`}
                              className="text-sm font-medium text-gray-800 hover:text-blue-600 transition-colors"
                            >
                              {studentName}
                            </Link>
                          ) : (
                            <div className="text-sm font-medium text-gray-800">
                              {studentName}
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <div className="text-sm font-semibold text-emerald-600">
                            {typeof p.amount === "number"
                              ? p.amount.toLocaleString()
                              : String(p.amount)}{" "}
                            so'm
                          </div>
                          <div className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                            {methodLabel(p.paymentType?.name)}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top whitespace-nowrap">
                        <div className="text-sm font-medium text-blue-600">
                          {paidMonth}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top min-w-[150px]">
                        <div className="flex flex-col items-start gap-1">
                          {p.group?.id ? (
                            <Link
                              to={`/groups/${p.group.id}`}
                              className="inline-block bg-gray-100 text-foreground px-2 py-1 rounded text-xs font-medium border border-gray-200 hover:text-blue-600 hover:bg-gray-200 transition-colors"
                            >
                              {groupName}
                            </Link>
                          ) : (
                            <span className="inline-block bg-gray-100 text-foreground px-2 py-1 rounded text-xs font-medium border border-gray-200">
                              {groupName}
                            </span>
                          )}
                          <div className="flex flex-col mt-0.5 pl-1">
                            <span className="text-[12px] font-medium text-gray-500">
                              {teacherName}
                            </span>
                            {(p.course?.name || p.group?.course?.name) && (
                              <span className="text-[10px] text-muted-foreground mt-0.5">
                                {p.course?.name || p.group?.course?.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top whitespace-nowrap">
                        <div className="flex items-start flex-col">
                          <div className="text-sm text-gray-700">
                            {adminName}
                          </div>
                          <div className="text-[10px] text-gray-400 mt-0.5">
                            {createdAtDateTime.date} {createdAtDateTime.time}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top max-w-[200px]">
                        {p.description ? (
                          <button
                            onClick={() => handleViewComment(p)}
                            className="text-sm text-blue-500 hover:text-blue-700 hover:underline text-left truncate w-full"
                          >
                            {t("FinanceTableBatafsil")}
                          </button>
                        ) : (
                          <div className="text-sm text-gray-400">
                            {t("FinanceTableIzohYoq")}
                          </div>
                        )}
                      </td>

                      <td className="pr-6 pl-4 py-4 text-right align-top">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            aria-label="o'chirish"
                            size="sm"
                            onClick={() => handleDeleteClick(p)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                            disabled={isDeleting}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
            <div className="flex items-center gap-2">
              <Select
                value={pageSize.toString()}
                onValueChange={(value) => onPageSizeChange(parseInt(value))}
              >
                <SelectTrigger className="h-9 w-20 border-gray-200">
                  <SelectValue placeholder="10" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center w-full justify-between pl-2 gap-2">
              <Button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                variant="outline"
                size="sm"
                className="rounded-lg px-3 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>

              <div className="flex items-center gap-1">
                {pageNumbers.map((pageNum, index) => (
                  <Button
                    key={`${pageNum}-${index}`}
                    onClick={() => {
                      if (typeof pageNum === "number") {
                        onPageChange(pageNum);
                      }
                    }}
                    size="sm"
                    variant={currentPage === pageNum ? "secondary" : "ghost"}
                    className={`h-9 px-3 rounded-md text-sm ${
                      currentPage === pageNum
                        ? "bg-purple-100 text-purple-700 hover:bg-purple-200"
                        : pageNum === "..."
                          ? "text-gray-400 hover:bg-transparent cursor-default"
                          : "text-gray-700 hover:bg-gray-100"
                    }`}
                    disabled={pageNum === "..."}
                  >
                    {pageNum}
                  </Button>
                ))}
              </div>

              <Button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                variant="outline"
                size="sm"
                className="rounded-lg px-3 py-2 h-9 text-sm border-gray-200 hover:bg-gray-50 disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("FinanceTableTo'lovo'chirish")}</DialogTitle>
            <DialogDescription>
              {paymentToDelete && (
                <>
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">
                        {t("FinanceTableO'quvchi")}
                      </span>
                      <span className="font-semibold">
                        {paymentToDelete.student?.fullname}
                      </span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">
                        {t("FinanceTableMiqdor")}
                      </span>
                      <span className="font-semibold text-emerald-600">
                        {typeof paymentToDelete.amount === "number"
                          ? paymentToDelete.amount.toLocaleString()
                          : String(paymentToDelete.amount)}{" "}
                        {t("FinanceTableSum")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        {t("FinanceTableOy")}
                      </span>
                      <span className="font-semibold">
                        {paymentToDelete.month?.name_uz || "-"}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-red-600 font-medium">
                    {t("FinanceTableTo'lovo'chirishSababi")}
                  </p>
                  <div className="mt-4">
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      {t("FinanceTableO'chirishSababi")}
                    </label>
                    <Textarea
                      placeholder="Nima uchun o'chirilayotganini yozing..."
                      value={deleteReason}
                      onChange={(e) => setDeleteReason(e.target.value)}
                      className="min-h-[80px]"
                    />
                  </div>
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose
              onClick={handleCancelDelete}
              disabled={isDeleting}
              className="disabled:opacity-50 border border-gray-200 px-3 rounded-lg shadow-xs cursor-pointer"
            >
              {t("FinanceTableBekorQilish")}
            </DialogClose>
            <Button
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-red-500 hover:bg-red-600 text-white disabled:opacity-50 cursor-pointer"
            >
              {isDeleting
                ? t("FinanceTableO'chirilmoqda")
                : t("FinanceTableO'chirish")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Comment Modal */}
      <Dialog open={commentModalOpen} onOpenChange={setCommentModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("FinanceTableIzohQoshish")}</DialogTitle>
            <DialogDescription>
              {paymentToComment && (
                <>
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">
                        {t("FinanceTableO'quvchi")}
                      </span>
                      <span className="font-semibold">
                        {paymentToComment.student?.fullname}
                      </span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">
                        {t("FinanceTableMiqdor")}
                      </span>
                      <span className="font-semibold text-emerald-600">
                        {typeof paymentToComment.amount === "number"
                          ? paymentToComment.amount.toLocaleString()
                          : String(paymentToComment.amount)}{" "}
                        {t("FinanceTableSum")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Oy:</span>
                      <span className="font-semibold">
                        {paymentToComment.month?.name_uz || "-"}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <Textarea
              placeholder="Izoh yozing..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="min-h-[100px]"
            />
          </div>

          <DialogFooter>
            <DialogClose
              onClick={handleCancelComment}
              disabled={isAddingComment}
              className="disabled:opacity-50"
            >
              {t("FinanceTableBekorQilish")}
            </DialogClose>
            <Button
              onClick={handleSaveComment}
              disabled={isAddingComment || !commentText.trim()}
              className=" disabled:opacity-50"
            >
              {isAddingComment ? "Saqlanmoqda..." : "Saqlash"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Comment Modal */}
      <Dialog
        open={viewCommentModalOpen}
        onOpenChange={setViewCommentModalOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("FinanceTableTo'lovIzohi")}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            {paymentToViewComment && (
              <>
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">
                      {t("FinanceTableO'quvchi")}:
                    </span>
                    <span className="font-semibold">
                      {paymentToViewComment?.student?.fullname}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Sana:</span>
                    <span className="font-semibold text-gray-800">
                      {formatDateTime(paymentToViewComment?.paymentDate).date}{" "}
                      <span className="text-muted-foreground text-xs">
                        {formatDateTime(paymentToViewComment?.paymentDate).time}
                      </span>
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {t("FinanceTableMiqdor")}:
                    </span>
                    <span className="font-semibold text-emerald-600">
                      {typeof paymentToViewComment?.amount === "number"
                        ? paymentToViewComment.amount.toLocaleString()
                        : String(paymentToViewComment?.amount || 0)}{" "}
                      {t("FinanceTableSum")}
                    </span>
                  </div>
                </div>
                <div className="bg-white border rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed max-h-[300px] overflow-y-auto">
                  {paymentToViewComment?.description}
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button
              onClick={() => {
                setViewCommentModalOpen(false);
                setPaymentToViewComment(null);
              }}
            >
              {t("FinanceTableYopish")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
