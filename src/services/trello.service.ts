import { api } from './api';
import type { TrelloCardsResponse, TrelloConnection } from './types';

/**
 * The Trello connection and its cards. Changes to Trello go through the
 * assistant and its confirmation cards, except ticking a card done on Today.
 * Card requests reject with ApiError 409 (`isTrelloReauthRequired`) when
 * Trello must be connected again.
 */
export const trelloService = {
  async connection(): Promise<TrelloConnection> {
    return (await api.get<TrelloConnection>('/trello/connection')).data;
  },

  /** The trello.com page where the user grants access. */
  async start(): Promise<string> {
    return (await api.post<{ url: string }>('/trello/connection/start')).data
      .url;
  },

  /** Hands over the token Trello put in the callback URL. */
  async connect(token: string, state: string): Promise<TrelloConnection> {
    return (
      await api.post<TrelloConnection>('/trello/connection', { token, state })
    ).data;
  },

  /** Revokes the token at Trello and forgets it. */
  async disconnect(): Promise<void> {
    await api.delete('/trello/connection');
  },

  /**
   * Open cards due by the end of today + `days`, overdue included; cards in
   * a "Done"-like list count as finished. `includeDoneToday` adds the cards
   * ticked done today (`dueComplete: true`).
   */
  async dueCards(
    days = 0,
    includeDoneToday = false,
  ): Promise<TrelloCardsResponse> {
    return (
      await api.get<TrelloCardsResponse>('/trello/cards/due', {
        params: includeDoneToday ? { days, includeDoneToday } : { days },
      })
    ).data;
  },

  /** Ticks the card's due date done, or clears the tick. */
  async setCardDone(id: string, done: boolean): Promise<void> {
    await api.patch(`/trello/cards/${id}`, { done });
  },
};
