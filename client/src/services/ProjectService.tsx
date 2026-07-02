import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import type { Project, Workspace } from '../components/Kanban/types';
import * as dbService from './apiService';
import { seedIfEmpty, getWorkspacesFromStore } from './store';

interface ProjectServiceState {
    workspaces: Workspace[];
    currentWorkspace: Workspace | null;
    projects: Project[];
    activities: any[];
    loading: boolean;
    error: string | null;

    loadData: (workspaceId?: number | string, signal?: AbortSignal) => Promise<void>;
    saveProject: (projectData: Partial<Project>, projectId?: number | string) => Promise<Project>;
    deleteProject: (projectId: number | string) => Promise<void>;
    archiveProject: (projectId: number | string) => Promise<void>;
}

const ProjectServiceContext = createContext<ProjectServiceState | undefined>(undefined);

export const ProjectServiceProvider = ({ children }: { children: ReactNode }) => {
    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
    const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(null);
    const [projects, setProjects] = useState<Project[]>([]);
    const [activities, setActivities] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async (providedWsId?: number | string, signal?: AbortSignal) => {
        setLoading(true);
        setError(null);
        try {
            // Ensure seed data exists
            seedIfEmpty();

            // Fetch Workspaces (falls back to local store)
            let loadedWorkspaces = await dbService.getWorkspaces(signal);
            if (!loadedWorkspaces || loadedWorkspaces.length === 0) {
                loadedWorkspaces = getWorkspacesFromStore() as Workspace[];
            }
            setWorkspaces(loadedWorkspaces);

            let activeWsId = providedWsId;
            let activeWs: Workspace | null = null;

            if (loadedWorkspaces.length > 0) {
                activeWs = loadedWorkspaces.find(w => String(w.id) === String(activeWsId)) || loadedWorkspaces[0];
                activeWsId = activeWs.id;
                setCurrentWorkspace(activeWs);
            } else {
                setCurrentWorkspace(null);
            }

            // Fetch Projects and Activities
            if (activeWsId) {
                const [projectsRes, actRes] = await Promise.all([
                    dbService.getProjects(activeWsId, signal),
                    dbService.getActivities(activeWsId, signal),
                ]);
                setProjects(projectsRes);
                setActivities(actRes);
            } else {
                setProjects([]);
                setActivities([]);
            }
        } catch (err: any) {
            if (err.name === 'AbortError') return;
            console.error('ProjectService load error:', err);
            setError(err.message || 'Failed to load data');
        } finally {
            if (!signal || !signal.aborted) {
                setLoading(false);
            }
        }
    }, []);

    const saveProject = async (projectData: Partial<Project>, projectId?: number | string): Promise<Project> => {
        // Use workspace id 1 as fallback
        const wsId = currentWorkspace?.id ?? 1;

        let savedProject: Project;
        if (projectId) {
            savedProject = await dbService.updateProject(projectId, projectData);
        } else {
            savedProject = await dbService.createProject({ workspace_id: wsId, ...projectData });
        }

        if (!projectId) {
            setProjects(prev => [...prev, savedProject]);
        } else {
            setProjects(prev => prev.map(p => String(p.id) === String(projectId) ? savedProject : p));
        }
        return savedProject;
    };

    const deleteProject = async (projectId: number | string): Promise<void> => {
        await dbService.deleteProject(projectId);
        setProjects(prev => prev.filter(p => String(p.id) !== String(projectId)));
    };

    const archiveProject = async (projectId: number | string): Promise<void> => {
        const savedProject = await dbService.updateProject(projectId, { isArchived: true });
        setProjects(prev => prev.map(p => String(p.id) === String(projectId) ? savedProject : p));
    };

    return (
        <ProjectServiceContext.Provider value={{
            workspaces, currentWorkspace, projects, activities, loading, error,
            loadData, saveProject, deleteProject, archiveProject,
        }}>
            {children}
        </ProjectServiceContext.Provider>
    );
};

export const useProjectService = () => {
    const context = useContext(ProjectServiceContext);
    if (context === undefined) {
        throw new Error('useProjectService must be used within a ProjectServiceProvider');
    }
    return context;
};
