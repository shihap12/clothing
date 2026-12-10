import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { errorMessage } from '@/lib/apiError';
import { toast } from '@/stores/toastStore';

/** Mutation with Arabic success/error toasts and cache invalidation. */
export function useMutationToast<TArgs, TResult>(fn: (args: TArgs) => Promise<TResult>, opts: { success?: string; invalidate?: QueryKey[] } = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      if (opts.success) toast.success(opts.success);
      opts.invalidate?.forEach((key) => qc.invalidateQueries({ queryKey: key }));
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}
