import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { lightColors, darkColors } from './theme';
import { generateRealRoadmap, generateEvaluation } from '../services/IAService';
import { RoadmapRepository } from '../repositories/RoadmapRepository';
import { NoteRepository } from '../repositories/NoteRepository';
import { UserRepository } from '../repositories/UserRepository';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const [evaluations, setEvaluations] = useState([]);
  const [roadmaps, setRoadmaps] = useState([]);
  const [notes, setNotes] = useState([]);
  const [user, setUser] = useState(null);
  const [isDbReady, setIsDbReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasRegisteredUser, setHasRegisteredUser] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const clearError = useCallback(() => setErrorMsg(null), []);

  useEffect(() => {
    (async () => {
      try {
        const [savedRoadmaps, savedNotes] = await Promise.all([
          RoadmapRepository.getAll(),
          NoteRepository.getAll(),
        ]);
        const exists = await UserRepository.checkIfUserExists();

        setRoadmaps(savedRoadmaps);
        setNotes(savedNotes);
        if (exists) {
          const existingUser = await UserRepository.find();
          setUser(existingUser);
          setHasRegisteredUser(true);
        }
      } finally {
        setIsDbReady(true);
        setIsLoading(false);
      }
    })();
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const saveEvaluation = useCallback((entry) => {
    setEvaluations((prev) => [entry, ...prev]);
  }, []);

  const addRoadmap = useCallback(async (topic) => {
    try {
      const newRoadmap = await generateRealRoadmap(topic);
      newRoadmap.topic = topic;
      await RoadmapRepository.create(newRoadmap);
      setRoadmaps((prev) => [newRoadmap, ...prev]);
      return newRoadmap;
    } catch (error) {
      const message = error.message || 'Error al generar la ruta de aprendizaje.';
      setErrorMsg(message);
      throw error;
    }
  }, []);

  const generateEval = useCallback(async (topic) => {
    try {
      const data = await generateEvaluation(topic);
      return data;
    } catch (error) {
      const message = error.message || 'Error al generar la evaluación.';
      setErrorMsg(message);
      throw error;
    }
  }, []);

  const updateRoadmapProgress = useCallback((roadmapId, progress) => {
    setRoadmaps((prev) =>
      prev.map((r) => (r.id === roadmapId ? { ...r, progress } : r)),
    );
  }, []);

  const addNote = useCallback(async (note) => {
    await NoteRepository.create(note);
    setNotes((prev) => [note, ...prev]);
  }, []);

  const updateNote = useCallback(async (id, updates) => {
    await NoteRepository.update(id, updates);
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates } : n)),
    );
  }, []);

  const deleteNote = useCallback(async (id) => {
    await NoteRepository.delete(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const deleteRoadmap = useCallback(async (id) => {
    await RoadmapRepository.delete(id);
    setRoadmaps((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const registerUser = useCallback(async (name, pin, question, answer) => {
    const newUser = await UserRepository.create(name, pin, question, answer);
    setUser(newUser);
    setHasRegisteredUser(true);
    setIsAuthenticated(true);
  }, []);

  const loginUser = useCallback(async (pin) => {
    const verified = await UserRepository.verifyPin(pin);
    if (!user) {
      const existingUser = await UserRepository.find();
      setUser(existingUser);
    }
    setIsAuthenticated(true);
    return verified;
  }, [user]);

  const getSecurityData = useCallback(async () => {
    return UserRepository.getSecurityData();
  }, []);

  const verifyAnswer = useCallback(async (answer) => {
    return UserRepository.verifyAnswer(answer);
  }, []);

  const updatePin = useCallback(async (newPin) => {
    await UserRepository.updatePin(newPin);
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
  }, []);

  const averageProgress = useMemo(() => {
    if (roadmaps.length === 0) return 0;
    const total = roadmaps.reduce((sum, r) => sum + (r.progress || 0), 0);
    return Math.round(total / roadmaps.length);
  }, [roadmaps]);

  const lastRoadmap = useMemo(() => {
    return roadmaps.length > 0 ? roadmaps[0] : null;
  }, [roadmaps]);

  const recentRoadmaps = useMemo(() => {
    return roadmaps.slice(0, 3);
  }, [roadmaps]);

  const totalMilestones = useMemo(() => {
    return roadmaps.reduce((sum, r) => sum + (r.milestones?.length || 0), 0);
  }, [roadmaps]);

  const completedMilestones = useMemo(() => {
    return roadmaps.reduce(
      (sum, r) =>
        sum + (r.milestones?.filter((m) => m.status === 'done').length || 0),
      0,
    );
  }, [roadmaps]);

  const colors = theme === 'light' ? lightColors : darkColors;

  return (
    <AppContext.Provider
      value={{
        theme,
        colors,
        toggleTheme,
        isLoading,
        evaluations,
        saveEvaluation,
        roadmaps,
        addRoadmap,
        deleteRoadmap,
        updateRoadmapProgress,
        averageProgress,
        lastRoadmap,
        recentRoadmaps,
        totalMilestones,
        completedMilestones,
        notes,
        addNote,
        updateNote,
        deleteNote,
        user,
        isDbReady,
        hasRegisteredUser,
        isAuthenticated,
        registerUser,
        loginUser,
        getSecurityData,
        verifyAnswer,
        updatePin,
        logout,
        errorMsg,
        clearError,
        generateEval,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return ctx;
}
