import { useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "@/services/api";
import { AuthContext, type User } from "./auth";

const storageKey = "crosscare.session";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, updateToken] = useState(() =>
    sessionStorage.getItem(storageKey),
  );
  const queryClient = useQueryClient();
  const me = useQuery({
    queryKey: ["current-user", token],
    queryFn: ({ signal }) =>
      api<User>("/auth/me", { signal }, token ?? undefined),
    enabled: Boolean(token),
    retry: false,
    gcTime: 0,
  });
  const unauthorized = me.error instanceof ApiError && me.error.status === 401;

  useEffect(() => {
    if (unauthorized) {
      sessionStorage.removeItem(storageKey);
      updateToken(null);
      queryClient.clear();
    }
  }, [unauthorized, queryClient]);

  function setToken(value: string | null) {
    queryClient.clear();
    if (value) sessionStorage.setItem(storageKey, value);
    else sessionStorage.removeItem(storageKey);
    updateToken(value);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user: token ? me.data : undefined,
        pending: Boolean(token) && (me.isPending || unauthorized),
        error: Boolean(token && me.isError && !me.data && !unauthorized),
        refreshing: me.isFetching,
        refreshFailed: me.isRefetchError && !unauthorized,
        retry: () => {
          void me.refetch();
        },
        setToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
