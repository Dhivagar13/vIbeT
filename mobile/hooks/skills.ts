import { useState, useEffect, useCallback } from 'react';
import { skillsApi, type SkillRecord } from '../lib/api/skills';
import type { SkillAssessment, SkillResult, SkillProject, SkillLeaderboardEntry } from '../lib/types';

export function useSkills() {
  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSkills = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await skillsApi.listSkills();
      setSkills(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load skills');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSkills(); }, [fetchSkills]);

  return { skills, loading, error, refetch: fetchSkills };
}

export function useSkillAssessments(skillId?: string) {
  const [assessments, setAssessments] = useState<SkillAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssessments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await skillsApi.listAssessments(skillId);
      setAssessments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assessments');
    } finally {
      setLoading(false);
    }
  }, [skillId]);

  useEffect(() => { fetchAssessments(); }, [fetchAssessments]);

  return { assessments, loading, error, refetch: fetchAssessments };
}

export function useSkillAssessmentDetail(id: string | undefined) {
  const [assessment, setAssessment] = useState<SkillAssessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssessment = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await skillsApi.getAssessment(id);
      setAssessment(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assessment');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchAssessment(); }, [fetchAssessment]);

  return { assessment, loading, error, refetch: fetchAssessment };
}

export function useSkillResults(userId: string | undefined) {
  const [results, setResults] = useState<SkillResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResults = useCallback(async () => {
    if (!userId) { setLoading(false); return; }
    try {
      setLoading(true);
      setError(null);
      const data = await skillsApi.getResults(userId);
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load results');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { fetchResults(); }, [fetchResults]);

  return { results, loading, error, refetch: fetchResults };
}

export function useSubmitSkillAssessment() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(async (assessmentId: string, answers: Record<number, number>): Promise<SkillResult | null> => {
    try {
      setSubmitting(true);
      setError(null);
      const result = await skillsApi.submitAssessment(assessmentId, answers);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit assessment');
      return null;
    } finally {
      setSubmitting(false);
    }
  }, []);

  return { submit, submitting, error };
}

export function useSkillProjects(skillId?: string) {
  const [projects, setProjects] = useState<SkillProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await skillsApi.listProjects(skillId);
      setProjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [skillId]);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  return { projects, loading, error, refetch: fetchProjects };
}

export function useSkillLeaderboard(skillId?: string) {
  const [entries, setEntries] = useState<SkillLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBoard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await skillsApi.getLeaderboard(skillId);
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  }, [skillId]);

  useEffect(() => { fetchBoard(); }, [fetchBoard]);

  return { entries, loading, error, refetch: fetchBoard };
}
