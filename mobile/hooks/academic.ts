import { useState, useEffect, useCallback } from 'react';
import { notesApi, papersApi, type NoteWithMeta, type PaperWithMeta } from '../lib/api/academic';

export function useNotes(subjectId?: string) {
  const [notes, setNotes] = useState<NoteWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await notesApi.listNotes(subjectId ? { subject_id: subjectId } : undefined);
      setNotes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notes');
    } finally {
      setLoading(false);
    }
  }, [subjectId]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  return { notes, loading, error, refetch: fetchNotes };
}

export function useNoteDetail(id: string | undefined) {
  const [note, setNote] = useState<NoteWithMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNote = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await notesApi.getNote(id);
      setNote(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load note');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchNote(); }, [fetchNote]);

  return { note, loading, error, refetch: fetchNote };
}

export function usePapers(subjectId?: string, year?: number) {
  const [papers, setPapers] = useState<PaperWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPapers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await papersApi.listPapers({
        ...(subjectId ? { subject_id: subjectId } : {}),
        ...(year ? { year } : {}),
      });
      setPapers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load papers');
    } finally {
      setLoading(false);
    }
  }, [subjectId, year]);

  useEffect(() => { fetchPapers(); }, [fetchPapers]);

  return { papers, loading, error, refetch: fetchPapers };
}

export function usePaperDetail(id: string | undefined) {
  const [paper, setPaper] = useState<PaperWithMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPaper = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await papersApi.getPaper(id);
      setPaper(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load paper');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchPaper(); }, [fetchPaper]);

  return { paper, loading, error, refetch: fetchPaper };
}
