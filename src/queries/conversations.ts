import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';

import {
  chatService,
  pendingActionsService,
  type Conversation,
  type ConversationUpdate,
  type PendingAction,
} from '../services';
import { patchCache, queryClient, rollback } from './query-client';
import { queryKeys } from './keys';
import { refreshGoogleData } from './google';

/**
 * Most recently updated first. Refreshed every minute so briefings written
 * by the scheduler show up without a reload.
 */
export function useConversations() {
  return useQuery({
    queryKey: queryKeys.conversations,
    queryFn: chatService.listConversations,
    refetchInterval: 60_000,
  });
}

/** Shortest query the backend searches for. */
export const CHAT_SEARCH_MIN_LENGTH = 2;

/**
 * Text search over the user's chats. Keeps showing the previous results while
 * the next query loads, so the list does not flicker between keystrokes.
 */
export function useChatSearch(q: string) {
  const query = q.trim();
  return useQuery({
    queryKey: queryKeys.chatSearch(query),
    queryFn: ({ signal }) => chatService.search(query, signal),
    enabled: query.length >= CHAT_SEARCH_MIN_LENGTH,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

/** Same order as the backend: pinned (newest pin first), then by activity. */
export function sortConversations(list: Conversation[]): Conversation[] {
  const time = (s: string | null) => (s ? Date.parse(s) : 0);
  return [...list].sort(
    (a, b) =>
      Number(!!b.pinnedAt) - Number(!!a.pinnedAt) ||
      time(b.pinnedAt) - time(a.pinnedAt) ||
      time(b.updatedAt) - time(a.updatedAt),
  );
}

/** Rename and/or pin. Applied to the list at once, rolled back on error. */
export function useUpdateConversation() {
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: ConversationUpdate }) =>
      chatService.updateConversation(id, patch),
    onMutate: ({ id, patch }) =>
      patchCache<Conversation[]>(queryKeys.conversations, (old) =>
        sortConversations(
          old.map((c) => {
            if (c.id !== id) return c;
            const next = { ...c };
            if (patch.title !== undefined)
              Object.assign(next, { title: patch.title, customTitle: true });
            if (patch.pinned !== undefined && patch.pinned !== !!c.pinnedAt)
              next.pinnedAt = patch.pinned ? new Date().toISOString() : null;
            return next;
          }),
        ),
      ),
    onError: (_err, _vars, snapshot) => rollback(snapshot),
    onSuccess: (conversation) =>
      queryClient.setQueryData<Conversation[]>(
        queryKeys.conversations,
        (old) =>
          old
            ? sortConversations(
                old.map((c) => (c.id === conversation.id ? conversation : c)),
              )
            : old,
      ),
  });
}

/** Clears the "unread" mark of a briefing; the list order does not change. */
export function useMarkConversationRead() {
  return useMutation({
    mutationFn: (id: string) => chatService.markRead(id),
    onMutate: (id) =>
      patchCache<Conversation[]>(queryKeys.conversations, (old) =>
        old.map((c) =>
          c.id === id && !c.readAt
            ? { ...c, readAt: new Date().toISOString() }
            : c,
        ),
      ),
    onError: (_err, _id, snapshot) => rollback(snapshot),
  });
}

export function useCreateConversation() {
  return useMutation({
    mutationFn: chatService.createConversation,
    onSuccess: (conversation) => {
      queryClient.setQueryData<Conversation[]>(
        queryKeys.conversations,
        (old) => (old ? [conversation, ...old] : old),
      );
      queryClient.setQueryData(queryKeys.messages(conversation.id), []);
      queryClient.setQueryData(queryKeys.pendingActions(conversation.id), []);
    },
  });
}

export function useDeleteConversation() {
  return useMutation({
    mutationFn: (id: string) => chatService.deleteConversation(id),
    onMutate: (id) =>
      patchCache<Conversation[]>(queryKeys.conversations, (old) =>
        old.filter((c) => c.id !== id),
      ),
    onError: (_err, _id, snapshot) => rollback(snapshot),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.messages(id) });
      queryClient.removeQueries({ queryKey: queryKeys.pendingActions(id) });
    },
  });
}

/**
 * Message history. `pollUntilReply` refetches every 2s until the last message
 * is from the assistant: use it for a briefing started with `useRunBriefing`
 * (a 404 then means generation failed and polling stops).
 */
export function useMessages(
  conversationId: string | undefined,
  options: { pollUntilReply?: boolean } = {},
) {
  return useQuery({
    queryKey: queryKeys.messages(conversationId ?? ''),
    queryFn: () => chatService.listMessages(conversationId!),
    enabled: !!conversationId,
    refetchInterval: options.pollUntilReply
      ? (query) => {
          if (query.state.status === 'error') return false;
          const last = query.state.data?.at(-1);
          return last?.role === 'assistant' ? false : 2000;
        }
      : undefined,
  });
}

/** Confirmation cards of a conversation, including already decided ones. */
export function usePendingActions(conversationId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.pendingActions(conversationId ?? ''),
    queryFn: () => pendingActionsService.list(conversationId!),
    enabled: !!conversationId,
  });
}

/** Undo on a resolved card: reverts in Google what the action did. */
export function useUndoAction(conversationId: string) {
  return useMutation({
    mutationFn: (actionId: string) => pendingActionsService.undo(actionId),
    onSuccess: (action) => {
      queryClient.setQueryData<PendingAction[]>(
        queryKeys.pendingActions(conversationId),
        (old) => old?.map((a) => (a.id === action.id ? action : a)),
      );
      refreshGoogleData();
    },
  });
}
