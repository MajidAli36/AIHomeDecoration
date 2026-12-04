import { create } from 'zustand';

import { analyticsService } from '@/services/analytics';
import { projectsService } from '@/services/projects';
import type { Project, ProjectInput, ProjectStatus, PropertyType } from '@/types/project';
import type { Room, RoomInput, RoomPhoto } from '@/types/room';
import type { MeasurementSet } from '@/types/measurement';
import { createAppError, getUserFacingErrorMessage } from '@/utils/errors';

type SortKey = 'updated' | 'title' | 'status';

interface ProjectState {
  projects: Project[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  search: string;
  propertyFilter: PropertyType | 'All';
  statusFilter: ProjectStatus | 'All';
  sortKey: SortKey;
  hydrate: () => Promise<void>;
  setSearch: (value: string) => void;
  setPropertyFilter: (value: PropertyType | 'All') => void;
  setStatusFilter: (value: ProjectStatus | 'All') => void;
  setSortKey: (value: SortKey) => void;
  createProject: (input: ProjectInput) => Promise<Project>;
  updateProject: (id: string, input: Partial<ProjectInput>) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;
  addRoom: (projectId: string, input: RoomInput) => Promise<Room>;
  updateRoom: (
    projectId: string,
    roomId: string,
    input: Partial<RoomInput> & {
      photos?: RoomPhoto[];
      measurements?: MeasurementSet;
      scanId?: string | null;
    },
  ) => Promise<Room>;
  deleteRoom: (projectId: string, roomId: string) => Promise<void>;
  getProject: (id: string) => Project | undefined;
  getFilteredProjects: () => Project[];
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  status: 'idle',
  error: null,
  search: '',
  propertyFilter: 'All',
  statusFilter: 'All',
  sortKey: 'updated',

  hydrate: async () => {
    set({ status: 'loading', error: null });
    try {
      const projects = await projectsService.list();
      set({ projects, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: getUserFacingErrorMessage(error) });
    }
  },

  setSearch: (search) => set({ search }),
  setPropertyFilter: (propertyFilter) => set({ propertyFilter }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setSortKey: (sortKey) => set({ sortKey }),

  createProject: async (input) => {
    const { useAuthStore } = await import('@/store/authStore');
    const user = useAuthStore.getState().user;
    if (user?.isGuest && get().projects.length >= 1) {
      throw createAppError(
        'VALIDATION',
        'Guest mode allows one project. Sign up to create more.',
      );
    }
    const project = await projectsService.create(input);
    set((state) => ({ projects: [project, ...state.projects] }));
    analyticsService.track('project_created', { projectId: project.id });
    return project;
  },

  updateProject: async (id, input) => {
    const project = await projectsService.update(id, input);
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? project : p)),
    }));
    return project;
  },

  deleteProject: async (id) => {
    await projectsService.remove(id);
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
    }));
  },

  addRoom: async (projectId, input) => {
    const room = await projectsService.addRoom(projectId, input);
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId ? { ...p, rooms: [...p.rooms, room] } : p,
      ),
    }));
    return room;
  },

  updateRoom: async (projectId, roomId, input) => {
    const room = await projectsService.updateRoom(projectId, roomId, input);
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId
          ? { ...p, rooms: p.rooms.map((r) => (r.id === roomId ? room : r)) }
          : p,
      ),
    }));
    return room;
  },

  deleteRoom: async (projectId, roomId) => {
    await projectsService.deleteRoom(projectId, roomId);
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId
          ? { ...p, rooms: p.rooms.filter((r) => r.id !== roomId) }
          : p,
      ),
    }));
  },

  getProject: (id) => get().projects.find((p) => p.id === id),

  getFilteredProjects: () => {
    const { projects, search, propertyFilter, statusFilter, sortKey } = get();
    const q = search.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      if (propertyFilter !== 'All' && p.propertyType !== propertyFilter) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
    return [...filtered].sort((a, b) => {
      if (sortKey === 'title') return a.title.localeCompare(b.title);
      if (sortKey === 'status') return a.status.localeCompare(b.status);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  },
}));
