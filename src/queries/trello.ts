import { useMutation, useQuery } from '@tanstack/react-query';

import { trelloService, type TrelloConnection } from '../services';
import { queryClient } from './query-client';
import { queryKeys } from './keys';

export function useTrelloConnection() {
  return useQuery({
    queryKey: queryKeys.trelloConnection,
    queryFn: trelloService.connection,
    staleTime: 60_000,
  });
}

/** Sends the browser to trello.com to grant access; it comes back to /trello/callback. */
export function useStartTrello() {
  return useMutation({
    mutationFn: trelloService.start,
    onSuccess: (url) => window.location.assign(url),
  });
}

export function useConnectTrello() {
  return useMutation({
    mutationFn: ({ token, state }: { token: string; state: string }) =>
      trelloService.connect(token, state),
    onSuccess: (connection) => {
      queryClient.setQueryData(queryKeys.trelloConnection, connection);
      void queryClient.invalidateQueries({ queryKey: queryKeys.trello });
    },
  });
}

export function useDisconnectTrello() {
  return useMutation({
    mutationFn: trelloService.disconnect,
    onSuccess: () => {
      queryClient.setQueryData<TrelloConnection>(
        queryKeys.trelloConnection,
        (old) =>
          old && {
            ...old,
            connected: false,
            username: null,
            fullName: null,
            connectedAt: null,
          },
      );
      // Cached cards belong to the revoked account.
      queryClient.removeQueries({ queryKey: ['trello', 'due'] });
    },
  });
}

/** Cards due by the end of today + `days`; only asked for when connected. */
export function useTrelloDueCards(days = 0) {
  const connection = useTrelloConnection();
  return useQuery({
    queryKey: queryKeys.trelloDue(days),
    queryFn: () => trelloService.dueCards(days),
    enabled: connection.data?.connected === true,
    staleTime: 60_000,
  });
}
