export interface YearlyFinanceData {
  month: string;
  profit: number;
  debt: number;
}

export interface ChartFinanceData {
  month: string;
  profit: number; // Will be displayed as positive
  debt: number; // Will be displayed as negative
  shortMonth: string;
}

export interface HoveredPoint {
  payload: ChartFinanceData;
  index: number;
  type: "profit" | "debt";
}

export interface ModalPosition {
  x: number;
  y: number;
}
