import { api } from './api';
import type { Memory, MemoryInput } from './types';

export const memoriesService = {
  async list(): Promise<Memory[]> {
    return (await api.get<Memory[]>('/memories')).data;
  },

  async create(input: MemoryInput): Promise<Memory> {
    return (await api.post<Memory>('/memories', input)).data;
  },

  async update(id: string, patch: Partial<MemoryInput>): Promise<Memory> {
    return (await api.patch<Memory>(`/memories/${id}`, patch)).data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/memories/${id}`);
  },

  /** Forgets every note; goals and the profile stay. */
  async removeAll(): Promise<void> {
    await api.delete('/memories');
  },
};
