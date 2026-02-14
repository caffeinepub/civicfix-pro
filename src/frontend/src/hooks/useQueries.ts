import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile } from '../backend';

// User Profile
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Civic Issues (placeholder - backend not implemented)
export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  status: 'open' | 'in-progress' | 'resolved';
  timestamp: bigint;
  author: string;
}

export function useGetAllIssues() {
  const { actor, isFetching } = useActor();

  return useQuery<CivicIssue[]>({
    queryKey: ['allIssues'],
    queryFn: async () => {
      if (!actor) return [];
      // Backend method not implemented yet
      return [];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMyIssues() {
  const { actor, isFetching } = useActor();

  return useQuery<CivicIssue[]>({
    queryKey: ['myIssues'],
    queryFn: async () => {
      if (!actor) return [];
      // Backend method not implemented yet
      return [];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitIssue() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (issue: {
      title: string;
      description: string;
      category: string;
      latitude: number;
      longitude: number;
    }) => {
      if (!actor) throw new Error('Actor not available');
      // Backend method not implemented yet
      throw new Error('Backend not implemented');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allIssues'] });
      queryClient.invalidateQueries({ queryKey: ['myIssues'] });
    },
  });
}
