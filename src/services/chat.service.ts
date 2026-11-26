import { api } from './api';
import { streamAgent } from './sse';
import type {
  AgentEvent,
  ChatSearchHit,
  Conversation,
  ConversationUpdate,
  Message,
} from './types';

export const chatService = {
  async createConversation(): Promise<Conversation> {
    return (await api.post<Conversation>('/conversations')).data;
  },

  /** Pinned first, then most recently updated (up to 100). */
  async listConversations(): Promise<Conversation[]> {
    return (await api.get<Conversation[]>('/conversations')).data;
  },

  /** Rename and/or pin; neither changes the conversation's activity time. */
  async updateConversation(
    id: string,
    patch: ConversationUpdate,
  ): Promise<Conversation> {
    return (await api.patch<Conversation>(`/conversations/${id}`, patch)).data;
  },

  /** Conversations whose title or messages contain `q` (2+ characters). */
  async search(q: string, signal?: AbortSignal): Promise<ChatSearchHit[]> {
    return (
      await api.get<ChatSearchHit[]>('/conversations/search', {
        params: { q },
        signal,
      })
    ).data;
  },

  /** Marks a conversation as seen (keeps the first time it was read). */
  async markRead(id: string): Promise<void> {
    await api.post(`/conversations/${id}/read`);
  },

  async deleteConversation(id: string): Promise<void> {
    await api.delete(`/conversations/${id}`);
  },

  /** Full history in order, including tool_use / tool_result blocks. */
  async listMessages(conversationId: string): Promise<Message[]> {
    return (
      await api.get<Message[]>(`/conversations/${conversationId}/messages`)
    ).data;
  },

  /**
   * Sends a user message and streams the assistant's reply:
   *
   *   for await (const ev of chatService.sendMessage(id, text, ctrl.signal)) { ... }
   *
   * Sending while a confirmation card is open dismisses that action.
   */
  sendMessage(
    conversationId: string,
    text: string,
    signal?: AbortSignal,
  ): AsyncGenerator<AgentEvent> {
    return streamAgent(
      `/conversations/${conversationId}/messages`,
      { text },
      signal,
    );
  },
};
