// 📁 src/app/store.ts
import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";

const storageConfig = {
  getItem: (key: string) => Promise.resolve(localStorage.getItem(key)),
  setItem: (key: string, value: string) => {
    localStorage.setItem(key, value);
    return Promise.resolve(value);
  },
  removeItem: (key: string) => {
    localStorage.removeItem(key);
    return Promise.resolve();
  },
};

// Import your existing APIs
import { userApi } from "../features/user/userApi";
import authReducer from "../features/auth/authSlice";
import { authApi } from "@/features/auth/authApi";
import { teacherApi } from "@/features/teacher/teacherApi";
import { courseApi } from "@/features/courses/courseApi";
import { courseCategoryApi } from "@/features/course-category/course-categoryApi";
import { groupApi } from "@/features/group/groupApi";
import { studentApi } from "@/features/student/studentApi";
import { roomApi } from "@/features/room/roomApi";
import { coinsApi } from "@/features/coin-category/coinApi";
import { studentGroupApi } from "@/features/studentGroup/studentGroupApi";
import { branchesApi } from "@/features/branchs/branchApi";
import branchReducer from "@/features/branchs/branchSlice";
import userReducer from "@/features/user/userSlice";
import { productApi } from "@/features/gifts/giftApi";
import { productCategoryApi } from "@/features/gift-category/gift-categoryApi";
import { coinReasonApi } from "@/features/coin-category/coinReasonApi";
import { reasonApi } from "@/features/reasons/reasonApi";
import { employeesApi } from "@/features/employees/employeesApi";
import { rolePermissionApi } from "@/features/role-permission/roleApi";
import { attendanceApi } from "@/features/attendance/attendanceApi";
import { subjectApi } from "@/features/subjects/subjectsApi";
import { classesApi } from "@/features/classes/classApi";
import { scheduleApi } from "@/features/schedules/scheduleApi";
import { settingsApi } from "@/features/settings/settingsApi";
import { paymentsApi } from "@/features/payment/paymentApi"; //izzatillo/frontend
import { botApi } from "@/features/bot/botApi";
import { leadsApi } from "@/features/leads/leadsApi";

const authPersistConfig = {
  key: "auth",
  storage: storageConfig,
  whitelist: ["accessToken", "refreshToken"],
};

const persistedAuthReducer = persistReducer(authPersistConfig, authReducer);

export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer,
    branch: branchReducer,
    user: userReducer,

    // API Reducers
    [authApi.reducerPath]: authApi.reducer,
    [userApi.reducerPath]: userApi.reducer,
    [teacherApi.reducerPath]: teacherApi.reducer,
    [roomApi.reducerPath]: roomApi.reducer,
    [courseApi.reducerPath]: courseApi.reducer,
    [courseCategoryApi.reducerPath]: courseCategoryApi.reducer,
    [groupApi.reducerPath]: groupApi.reducer,
    [studentApi.reducerPath]: studentApi.reducer,
    [coinReasonApi.reducerPath]: coinReasonApi.reducer,
    [coinsApi.reducerPath]: coinsApi.reducer,
    [studentGroupApi.reducerPath]: studentGroupApi.reducer,
    [branchesApi.reducerPath]: branchesApi.reducer,
    [productApi.reducerPath]: productApi.reducer,
    [productCategoryApi.reducerPath]: productCategoryApi.reducer,
    [reasonApi.reducerPath]: reasonApi.reducer,
    [employeesApi.reducerPath]: employeesApi.reducer,
    [rolePermissionApi.reducerPath]: rolePermissionApi.reducer,
    [attendanceApi.reducerPath]: attendanceApi.reducer,
    [subjectApi.reducerPath]: subjectApi.reducer,
    [classesApi.reducerPath]: classesApi.reducer,
    [scheduleApi.reducerPath]: scheduleApi.reducer,
    [settingsApi.reducerPath]: settingsApi.reducer,
    [paymentsApi.reducerPath]: paymentsApi.reducer, //izzatillo/frontend
    [botApi.reducerPath]: botApi.reducer,
    [leadsApi.reducerPath]: leadsApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }).concat(
      // Existing API middleware
      authApi.middleware,
      teacherApi.middleware,
      userApi.middleware,
      courseApi.middleware,
      groupApi.middleware,
      studentApi.middleware,
      roomApi.middleware,
      coinReasonApi.middleware,
      coinsApi.middleware,
      branchesApi.middleware,
      courseCategoryApi.middleware,
      studentGroupApi.middleware,
      productApi.middleware,
      productCategoryApi.middleware,
      reasonApi.middleware,
      employeesApi.middleware,
      rolePermissionApi.middleware,
      attendanceApi.middleware,
      subjectApi.middleware,
      classesApi.middleware,
      scheduleApi.middleware,
      settingsApi.middleware,
      paymentsApi.middleware, //izzatillo/frontend
      botApi.middleware,//dilshod/frontend
      leadsApi.middleware//dilshod/frontend
    ),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
