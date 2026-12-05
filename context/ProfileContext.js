"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import useLocalStorage from "@/hooks/useLocalStorage";
import { STORAGE_KEYS } from "@/lib/constants";

const ProfileContext = createContext(null);

export const EMPTY_PROFILE = {
  name: "",
  headline: "",
  experienceYears: "",
  skills: [],
  summary: "",
};

// The job seeker's profile. The AI features read this to personalise match scores and cover letters.
export function ProfileProvider({ children }) {
  const [profile, setProfile, hydrated] = useLocalStorage(STORAGE_KEYS.profile, EMPTY_PROFILE);

  const saveProfile = useCallback((values) => setProfile({ ...EMPTY_PROFILE, ...values }), [setProfile]);

  const isComplete = Boolean(profile.name && profile.skills?.length);

  const value = useMemo(() => ({ profile, hydrated, saveProfile, isComplete }), [profile, hydrated, saveProfile, isComplete]);

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used inside <ProfileProvider>");
  return ctx;
}
