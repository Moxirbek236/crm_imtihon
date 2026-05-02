import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { logout, setCredentials } from "../auth/authSlice";

interface BranchState {
  branchId: number | null;
}

const initialState: BranchState = {
  branchId: 1, // Hardcoded to 1 as per user request to remove branch selection
};

const branchSlice = createSlice({
  name: "branch",
  initialState,
  reducers: {
    // Reducers kept for compatibility but should not be used in UI
    setBranchId: (state, action: PayloadAction<number>) => {
      state.branchId = 1;
    },
    clearBranchId: (state) => {
      state.branchId = 1;
    },
  },
  extraReducers: (builder) => {
    // Tizimdan chiqilganda branch id'ni tozalash
    builder.addCase(logout, (state) => {
      state.branchId = 1;
    });
    // Yangi profil/markazga kirilganda branch id'ni tozalash
    builder.addCase(setCredentials, (state) => {
      state.branchId = 1;
    });
  },
});

export const { setBranchId, clearBranchId } = branchSlice.actions;
export default branchSlice.reducer;
