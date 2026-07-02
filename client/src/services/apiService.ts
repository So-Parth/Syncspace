import type { Project, Workspace } from '../components/Kanban/types';
import {
  getStoreData, saveStoreData, getActivitiesFromStore, getWorkspacesFromStore,
  getProjects as localGetProjects, deleteProject as localDeleteProject,
} from './store';
import { v4 as uuidv4 } from 'uuid';

export const getAPIUrl = () => {
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        return '';
    }
    const injected = import.meta.env.VITE_API_URL;
    if (injected && injected.includes('localhost') && window.location.protocol === 'https:') {
        return '';
    }
    return injected || '';
};

export const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    };
};

/** Attempt an API call; if it fails (network/auth), use the fallback fn. */
async function withFallback<T>(apiFn: () => Promise<T>, fallbackFn: () => T): Promise<T> {
    try {
        return await apiFn();
    } catch {
        return fallbackFn();
    }
}

// ─── Workspaces ──────────────────────────────────────────────────────────────
export const getWorkspaces = async (signal?: AbortSignal): Promise<Workspace[]> => {
    return withFallback(
        async () => {
            const res = await fetch(`${getAPIUrl()}/api/workspaces`, { headers: getAuthHeaders(), signal });
            if (!res.ok) throw new Error('failed');
            return res.json() as Promise<Workspace[]>;
        },
        () => getWorkspacesFromStore() as Workspace[],
    );
};

// ─── Projects ────────────────────────────────────────────────────────────────
export const getProjects = async (workspaceId: string | number, signal?: AbortSignal): Promise<Project[]> => {
    return withFallback(
        async () => {
            const res = await fetch(`${getAPIUrl()}/api/workspaces/${workspaceId}/projects`, { headers: getAuthHeaders(), signal });
            if (!res.ok) throw new Error('failed');
            return res.json() as Promise<Project[]>;
        },
        () => localGetProjects().filter(p => !p.isArchived) as Project[],
    );
};

export const createProject = async (projectData: any): Promise<Project> => {
    return withFallback(
        async () => {
            const res = await fetch(`${getAPIUrl()}/api/projects`, {
                method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(projectData),
            });
            if (!res.ok) throw new Error('failed');
            return res.json() as Promise<Project>;
        },
        () => {
            const newProject: Project = {
                id: uuidv4(),
                title: projectData.title || projectData.name || 'Untitled Project',
                name: projectData.title || projectData.name || 'Untitled Project',
                description: projectData.description || '',
                status: projectData.status || 'not_started',
                priority: projectData.priority || 'medium',
                health: 'stable',
                progress: 0,
                color: projectData.color || '#b42c76',
                icon: projectData.icon || 'tactic',
                dueDate: projectData.dueDate || null,
                isArchived: false,
                ownerName: 'You',
                createdAt: Date.now(),
                updatedAt: Date.now(),
            };
            const data = getStoreData();
            data.projects.push(newProject);
            saveStoreData(data);
            return newProject as Project;
        },
    );
};

export const updateProject = async (projectId: string | number, projectData: any): Promise<Project> => {
    return withFallback(
        async () => {
            const res = await fetch(`${getAPIUrl()}/api/projects/${projectId}`, {
                method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(projectData),
            });
            if (!res.ok) throw new Error('failed');
            return res.json() as Promise<Project>;
        },
        () => {
            const data = getStoreData();
            const idx = data.projects.findIndex(p => String(p.id) === String(projectId));
            if (idx >= 0) {
                data.projects[idx] = {
                    ...data.projects[idx],
                    ...projectData,
                    title: projectData.title || projectData.name || data.projects[idx].title,
                    updatedAt: Date.now(),
                };
                saveStoreData(data);
                return data.projects[idx] as Project;
            }
            throw new Error('Project not found locally');
        },
    );
};

export const deleteProject = async (projectId: string | number): Promise<void> => {
    return withFallback(
        async () => {
            const res = await fetch(`${getAPIUrl()}/api/projects/${projectId}`, {
                method: 'DELETE', headers: getAuthHeaders(),
            });
            if (!res.ok) throw new Error('failed');
        },
        () => { localDeleteProject(String(projectId)); },
    );
};

// ─── Tasks ───────────────────────────────────────────────────────────────────
export const createTask = async (taskData: any): Promise<any> => {
    return withFallback(
        async () => {
            const res = await fetch(`${getAPIUrl()}/api/tasks`, {
                method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(taskData),
            });
            if (!res.ok) throw new Error('failed');
            return res.json();
        },
        () => {
            const newTask = {
                id: uuidv4(),
                projectId: String(taskData.project_id || taskData.projectId),
                title: taskData.title || 'New Task',
                description: taskData.description || '',
                status: taskData.status || 'todo',
                priority: taskData.priority || 'medium',
                assignee: taskData.assignee || '',
                dueDate: taskData.dueDate || '',
                tags: taskData.tags || [],
                position: 0, order: 0,
                createdAt: Date.now(), updatedAt: Date.now(),
            };
            const data = getStoreData();
            data.tasks.push(newTask);
            saveStoreData(data);
            return newTask;
        },
    );
};

export const updateTask = async (taskId: string | number, taskData: any): Promise<any> => {
    return withFallback(
        async () => {
            const res = await fetch(`${getAPIUrl()}/api/tasks/${taskId}`, {
                method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(taskData),
            });
            if (!res.ok) throw new Error('failed');
            return res.json();
        },
        () => {
            const data = getStoreData();
            const idx = data.tasks.findIndex(t => String(t.id) === String(taskId));
            if (idx >= 0) {
                data.tasks[idx] = { ...data.tasks[idx], ...taskData, updatedAt: Date.now() };
                saveStoreData(data);
                return data.tasks[idx];
            }
            return { id: taskId, ...taskData };
        },
    );
};

export const deleteTask = async (taskId: string | number): Promise<void> => {
    return withFallback(
        async () => {
            const res = await fetch(`${getAPIUrl()}/api/tasks/${taskId}`, {
                method: 'DELETE', headers: getAuthHeaders(),
            });
            if (!res.ok) throw new Error('failed');
        },
        () => {
            const data = getStoreData();
            data.tasks = data.tasks.filter(t => String(t.id) !== String(taskId));
            saveStoreData(data);
        },
    );
};

// ─── Activities ──────────────────────────────────────────────────────────────
export const getActivities = async (workspaceId: string | number, signal?: AbortSignal): Promise<any[]> => {
    return withFallback(
        async () => {
            const res = await fetch(`${getAPIUrl()}/api/workspaces/${workspaceId}/activities`, { headers: getAuthHeaders(), signal });
            if (!res.ok) throw new Error('failed');
            return res.json();
        },
        () => getActivitiesFromStore(),
    );
};

export const getUrgentTasks = async (): Promise<any[]> => {
    const data = getStoreData();
    return data.tasks
        .filter(t => (t.priority === 'urgent' || t.priority === 'high') && t.status !== 'completed')
        .slice(0, 5)
        .map(t => ({
            ...t,
            projectTitle: data.projects.find(p => String(p.id) === String(t.projectId))?.title || 'Unknown Project',
        }));
};
