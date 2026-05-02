export interface StudentPaymentParams {
  branchId: number | string;
  studentId: number | string;
  groupId: number | string;
}
export interface AttendanceCoinDay {
  date: string;
  day: number;
  attendance: string | null;
  isPresent: boolean;
  coin: number;
}

export interface AttendanceCoinData {
  success: boolean;
  data: {
    [monthYear: string]: AttendanceCoinDay[];
  };
}

export interface GroupCoinAttendanceParams {
  branchId: number;
  studentId: number;
  groupId: number;
  month?: string;
}
export interface StudentPaymentData {
  success: boolean;
  data: {
    discount: any;
    summary: {
      mustPayment: number;
      totalPayments: number;
      totalDebt: number;
    };
    months: Array<{
      monthId: number;
      monthName: {
        uz: string;
        ru: string;
        en: string;
      };
      mustPaymentMoney: number;
      paidMoney: number;
      qoldiqSumma: number;
      debtMoney: number;
      status: string;
      payments: Array<{
        id: number;
        amount: number;
        paymentDate: string;
        createdAt: string;
        description: string;
        user: {
          name: string;
          photo: string;
        };
      }>;
    }>;
  };
}
