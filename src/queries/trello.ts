import { useMutation, useQuery } from '@tanstack/react-query';

import {
  trelloService,
  type TrelloCardsResponse,
  type TrelloConnection,
} from '../services';
import { patchCache, queryClient, rollback } from './query-client';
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

/**
 * Cards due by the end of today + `days`; only asked for when connected.
 * `includeDoneToday` keeps the ones ticked today, for a day checklist.
 */
export function useTrelloDueCards(
  days = 0,
  options: { includeDoneToday?: boolean } = {},
) {
  const includeDoneToday = options.includeDoneToday ?? false;
  const connection = useTrelloConnection();
  return useQuery({
    queryKey: queryKeys.trelloDue(days, includeDoneToday),
    queryFn: () => trelloService.dueCards(days, includeDoneToday),
    enabled: connection.data?.connected === true,
    staleTime: 60_000,
  });
}

/** Ticks a card done or not, updating today's checklist right away. */
export function useSetTrelloCardDone() {
  return useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) =>
      trelloService.setCardDone(id, done),
    onMutate: ({ id, done }) =>
      patchCache<TrelloCardsResponse>(queryKeys.trelloDue(0, true), (old) => ({
        ...old,
        cards: old.cards.map((c) =>
          c.id === id ? { ...c, dueComplete: done } : c,
        ),
      })),
    onError: (_err, _vars, snapshot) => rollback(snapshot),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ['trello', 'due'] }),
  });
}
