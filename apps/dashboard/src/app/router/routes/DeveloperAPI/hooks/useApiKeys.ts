import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAPIKey,
  deleteAPIKey,
  getAPIKeys,
  regenerateAPIKey,
} from "@/actions/api-keys";
import { toast } from "@/components/ui/toast";

export const API_KEYS_QUERY_KEY = ["api-keys"] as const;

export function useApiKeys() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: API_KEYS_QUERY_KEY,
    queryFn: async () => {
      const res = await getAPIKeys();
      if (!res.success) {
        throw new Error(res.error || "Failed to load API keys");
      }
      return res.apis;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await createAPIKey();
      if (!res.success || !res.api) {
        throw new Error(res.error || "Failed to create API key");
      }
      return res.api;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: API_KEYS_QUERY_KEY });
      toast({
        message: "API key generated successfully.",
        state: "success",
      });
    },
    onError: (err: Error) => {
      toast({
        message: err.message || "Failed to generate API key.",
        state: "error",
      });
    },
  });

  const regenerateMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await regenerateAPIKey(id);
      if (!res.success || !res.api) {
        throw new Error(res.error || "Failed to regenerate API key");
      }
      return res.api;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: API_KEYS_QUERY_KEY });
      toast({
        message: "API key regenerated. Update your services with the new key.",
        state: "success",
      });
    },
    onError: (err: Error) => {
      toast({
        message: err.message || "Failed to regenerate API key.",
        state: "error",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await deleteAPIKey(id);
      if (!res.success) {
        throw new Error(res.error || "Failed to delete API key");
      }
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: API_KEYS_QUERY_KEY });
      toast({
        message: "API key revoked and deleted.",
        state: "success",
      });
    },
    onError: (err: Error) => {
      toast({
        message: err.message || "Failed to delete API key.",
        state: "error",
      });
    },
  });

  return {
    apiKeys: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    createKey: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    regenerateKey: regenerateMutation.mutateAsync,
    isRegenerating: regenerateMutation.isPending,
    deleteKey: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
