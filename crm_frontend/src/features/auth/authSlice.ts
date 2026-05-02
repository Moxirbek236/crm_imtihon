import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import i18n from "@/i18n";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
}

const initialState: AuthState = {
  accessToken: localStorage.getItem("accessToken"),
  refreshToken: localStorage.getItem("refreshToken"),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{
        accessToken: string;
        refreshToken?: string;
      }>
    ) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken || null;

      // faqat tokenlar localStorage'ga saqlanadi
      localStorage.setItem("accessToken", action.payload.accessToken);
      if (action.payload.refreshToken) {
        localStorage.setItem("refreshToken", action.payload.refreshToken);
      } else {
        localStorage.removeItem("refreshToken");
      }
    },

    logout: (state) => {
      state.accessToken = null;
      state.refreshToken = null;
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      // Logout bo'lganda tilni ham tozalash — boshqa rol uchun til "yopishib" qolmasin
      localStorage.removeItem("i18nextLng");
      localStorage.removeItem("language");
      i18n.changeLanguage("uz");
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
