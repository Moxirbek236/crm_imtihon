import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AppLayout from "./layouts/AppLayout";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import UnauthorizedPage from "./components/common/UnauthorizedPage";
import NotFoundPage from "./pages/NotFoundPage";
import { routes, type RouteConfig } from "./routes";
import { useGetProfileQuery } from "@/features/user/userApi";
import { clearUser, setError, setLoading, setUser } from "@/features/user/userSlice";
import { Spinner } from "./components/ui/spinner";
import { Toaster } from "./components/ui/sonner";

const LoginPage = lazy(() => import("./pages/LoginPage"));
const CenterAdminLayout = lazy(
  () => import("@/modes/learning-center/layouts/CenterAdminLayout"),
);

function ProfileLoader() {
  const dispatch = useDispatch();
  const token = useSelector((state: any) => state.auth.accessToken);

  const { data, isLoading, isSuccess, isError, error, isFetching } =
    useGetProfileQuery(undefined, {
      skip: !token,
      refetchOnMountOrArgChange: true,
    });

  useEffect(() => {
    if (!token) {
      dispatch(setLoading(false));
      return;
    }

    if (isLoading || isFetching) {
      dispatch(setLoading(true));
      return;
    }

    if (isSuccess && data) {
      dispatch(setUser(data));
      dispatch(setLoading(false));
      return;
    }

    if (isError) {
      dispatch(clearUser());
      dispatch(
        setError((error as any)?.data?.message || "Profilni yuklashda xatolik"),
      );
    }
  }, [token, isLoading, isFetching, isSuccess, isError, data, error, dispatch]);

  return null;
}

function App() {
  const token = useSelector((state: any) => state.auth.accessToken);
  const user = useSelector((state: any) => state.user.profile);
  const isLoading = useSelector((state: any) => state.user.isLoading);

  return (
    <Router>
      <AuthProvider>
        <Toaster richColors position="top-right" closeButton />
        <ProfileLoader />

        {token && (isLoading || !user) ? (
          <div className="flex items-center justify-center min-h-screen">
            <div className="flex items-center gap-3">
              <h4 className="text-lg">Yuklanmoqda...</h4>
              <Spinner />
            </div>
          </div>
        ) : (
          <Routes>
            <Route
              path="/login"
              element={
                <Suspense
                  fallback={
                    <div className="flex items-center justify-center min-h-screen">
                      <Spinner />
                    </div>
                  }
                >
                  <LoginPage />
                </Suspense>
              }
            />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="unauthorized" element={<UnauthorizedPage />} />
              <Route
                element={
                  <Suspense
                    fallback={
                      <div className="flex items-center justify-center min-h-screen">
                        <Spinner />
                      </div>
                    }
                  >
                    <CenterAdminLayout />
                  </Suspense>
                }
              >
                {routes.map((route) => renderRoute(route))}
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        )}
      </AuthProvider>
    </Router>
  );
}

function renderRoute(route: RouteConfig): React.ReactElement {
  const element =
    typeof route.component === "function"
      ? React.createElement(route.component)
      : route.component;

  if (route.children?.length) {
    return (
      <Route key={route.path} path={route.path} element={element}>
        {route.children.map((child) => {
          const childElement =
            typeof child.component === "function"
              ? React.createElement(child.component)
              : child.component;

          return <Route key={child.path} path={child.path} element={childElement} />;
        })}
      </Route>
    );
  }

  return <Route key={route.path} path={route.path} element={element} />;
}

export default App;
