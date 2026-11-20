import { useNavigate } from 'react-router-dom';

import { useCreateConversation } from '../../queries';
import type { ChatLocationState } from './ChatView';

/** Creates a conversation and opens it with `text` as the first message. */
export function useStartChat() {
  const navigate = useNavigate();
  const create = useCreateConversation();

  const start = async (text: string) => {
    const conversation = await create.mutateAsync();
    navigate(`/chat/${conversation.id}`, {
      state: { initialMessage: text } satisfies ChatLocationState,
    });
  };

  return { start, isPending: create.isPending, error: create.error };
}
