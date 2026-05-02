import { useEffect } from "react";
import { useGetProfileQuery } from "@/features/user/userApi";
import { useDispatch } from "react-redux";
import { setUser, setLoading } from "@/features/user/userSlice";

export default function ProfileLoader() {
  const dispatch = useDispatch();
  const token = localStorage.getItem("accessToken");

  const { data, isLoading, isSuccess, isError, error } = useGetProfileQuery(
    undefined,
    {
      skip: !token,
      refetchOnMountOrArgChange: true,
    },
  );

  useEffect(() => {
    if (isLoading) {
      dispatch(setLoading(true));
    } else if (isSuccess && data) {
      dispatch(setUser(data));
    } else if (isError) {
      dispatch(setLoading(false));
    }
  }, [isLoading, isSuccess, isError, data, error, dispatch]);

  return null; // UI chiqmaydi
}
