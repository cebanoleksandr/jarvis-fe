import { useMutation, useQuery } from '@tanstack/react-query';

import {
  googleService,
  type DateRange,
  type GoogleConnection,
  type TasksResponse,
} from '../services';
import { patchCache, queryClient, rollback } from './query-client';
import { queryKeys } from './keys';

/**
 * Calendar events for a day range; today when `range` is omitted. On
 * `error.isGoogleReauthRequired` offer "Sign in with Google" again.
 */
export function useCalendarEvents(
  range?: DateRange,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: queryKeys.calendarEvents(range?.from, range?.to),
    queryFn: () => googleService.events(range),
    staleTime: 60_000,
    enabled: options.enabled,
  });
}

export function useTasks(options: { includeCompleted?: boolean } = {}) {
  const includeCompleted = options.includeCompleted ?? false;
  return useQuery({
    queryKey: queryKeys.tasks(includeCompleted),
    queryFn: () => googleService.tasks(includeCompleted),
    staleTime: 60_000,
  });
}

/** Completes or reopens a task, updating today's checklist right away. */
export function useSetTaskDone() {
  return useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) =>
      googleService.setTaskDone(id, done),
    onMutate: ({ id, done }) =>
      patchCache<TasksResponse>(queryKeys.tasks(true), (old) => ({
        ...old,
        tasks: old.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                status: done ? 'completed' : 'needsAction',
                completedAt: done ? new Date().toISOString() : undefined,
              }
            : t,
        ),
      })),
    onError: (_err, _vars, snapshot) => rollback(snapshot),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useGoogleConnection() {
  return useQuery({
    queryKey: queryKeys.googleConnection,
    queryFn: googleService.connection,
  });
}

export function useDisconnectGoogle() {
  return useMutation({
    mutationFn: googleService.disconnect,
    onSuccess: () => {
      queryClient.setQueryData<GoogleConnection>(queryKeys.googleConnection, {
        connected: false,
        services: { calendar: false, tasks: false },
        connectedAt: null,
      });
      // Cached events and tasks belong to the revoked account.
      queryClient.removeQueries({ queryKey: queryKeys.calendar });
      queryClient.removeQueries({ queryKey: ['tasks'] });
    },
  });
}

/** Events and tasks shown elsewhere (Today, sidebar) after the assistant changed them. */
export function refreshGoogleData() {
  void queryClient.invalidateQueries({ queryKey: queryKeys.calendar });
  void queryClient.invalidateQueries({ queryKey: ['tasks'] });
  void queryClient.invalidateQueries({ queryKey: ['trello', 'due'] });
}
