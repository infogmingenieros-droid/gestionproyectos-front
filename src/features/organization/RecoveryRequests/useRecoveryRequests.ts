import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { listRecoveryRequests } from "../../../core/services/authService";
import type { RecoveryRequest } from "../../../core/interfaces/auth.interface";

export interface RecoveryRequestFilters {
  search?: string;
}

export function useRecoveryRequests(filters: RecoveryRequestFilters = {}) {
  const { search = "" } = filters;

  const { data: requests = [], isLoading } = useQuery<RecoveryRequest[]>({
    queryKey: ["recovery-requests"],
    queryFn: listRecoveryRequests,
  });

  const visibleRequests = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return requests;
    return requests.filter(
      (r) =>
        r.name.toLowerCase().includes(term) ||
        r.email.toLowerCase().includes(term),
    );
  }, [requests, search]);

  return {
    isLoading,
    requests: visibleRequests,
  };
}
