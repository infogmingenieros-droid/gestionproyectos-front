import { useQuery } from "@tanstack/react-query";
import { getWorkerById } from "../../core/services/workerService";
import type { Worker } from "../../core/interfaces/worker.interface";

export function useWorkerDetail(workerId: number) {
  const enabled = Number.isInteger(workerId) && workerId > 0;
  const { data = null, isLoading } = useQuery<Worker>({
    queryKey: ["worker", workerId],
    queryFn: () => getWorkerById(workerId),
    enabled,
  });
  return { worker: data, isLoading };
}
