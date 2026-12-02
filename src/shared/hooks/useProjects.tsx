import { useCallback, useEffect, useRef, useState } from 'react';
import { Project } from '../types/projects';
import { API_URL } from '@/shared/constants/api';

interface ProjectsCache {
  data: Project[];
  timestamp: number;
}

let cache: ProjectsCache | null = null;
const STALE_TIME_MS = 5 * 60 * 1000; // 5 minuti

interface UseProjectsReturn {
  projects: Project[];
  isLoading: boolean;
  error: Error | null;
  /** Riesegue il fetch, annullando un'eventuale richiesta in corso */
  retry: () => void;
}

async function fetchFromServer(signal: AbortSignal): Promise<Project[]> {
  const timeController = new AbortController();
  const timer = window.setTimeout(() => timeController.abort(), 2500);

  const onParentAbort = () => timeController.abort();
  if (signal.aborted) {
    timeController.abort();
  } else {
    signal.addEventListener('abort', onParentAbort, { once: true });
  }

  try {
    const response = await fetch(`${API_URL}/api/projects`, {
      signal: timeController.signal,
    });
    if (!response.ok) throw new Error(`Richiesta fallita: ${response.status}`);
    return await response.json();
  } finally {
    window.clearTimeout(timer);
    signal.removeEventListener('abort', onParentAbort);
  }
}

async function fetchSnapshot(signal: AbortSignal): Promise<Project[]> {
  const response = await fetch('/data/projects.json', { signal });
  if (!response.ok) throw new Error(`Richiesta fallita: ${response.status}`);
  return response.json();
}

/**
 * Espone i progetti con cache di 5 minuti: se i dati sono freschi
 * non viene emessa nessuna richiesta.
 * Le richieste in volo vengono annullate quando il componente che
 * usa l'hook si smonta (es. cambio di route).
 * @returns stato dei progetti, loading, errore e funzione di retry
 */
export function useProjects(): UseProjectsReturn {
  const [projects, setProjects] = useState<Project[]>(cache?.data ?? []);
  const [isLoading, setIsLoading] = useState<boolean>(cache === null);
  const [error, setError] = useState<Error | null>(null);
  // ponte tra load (che crea il controller) e il cleanup (che lo annulla)
  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    const run = async () => {
      setError(null);

      if (cache === null) {
        setIsLoading(true);
        try {
          const snapshot = await fetchSnapshot(controller.signal);
          if (controller.signal.aborted) return;
          cache = { data: snapshot, timestamp: Date.now() };
          setProjects(snapshot);
          setIsLoading(false);
        } catch (err) {
          if (controller.signal.aborted) return;
          if (err instanceof Error && err.name === 'AbortError') return;
          const normalizedError =
            err instanceof Error
              ? err
              : new Error('Errore nel recupero dei progetti');
          setError(normalizedError);
          setProjects([]);
          setIsLoading(false);
          return;
        }
      }

      try {
        const fresh = await fetchFromServer(controller.signal);
        if (controller.signal.aborted || !Array.isArray(fresh)) return;
        if (JSON.stringify(fresh) !== JSON.stringify(cache?.data)) {
          cache = { data: fresh, timestamp: Date.now() };
          setProjects(fresh);
        }
      } catch {
        //! Fallback silenzioso: restano visibili i dati dello snapshot o della cache
      }
    };

    void run();
  }, []);

  useEffect(() => {
    if (cache !== null && Date.now() - cache.timestamp < STALE_TIME_MS) {
      return;
    }

    load();
    return () => controllerRef.current?.abort();
  }, [load]);
  return { projects, isLoading, error, retry: load };
}
