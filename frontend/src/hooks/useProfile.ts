import { useState, useEffect } from 'react';
import { ProfileData } from '../types';

const STORAGE_KEY = 'pathora_user_profile';

const DEFAULT_PROFILE: ProfileData = {
  fullName: 'Pathora Explorer',
  phone: '+1 (555) 382-9014',
  email: 'explorer@pathora.ai',
};

export function useProfile() {
  const [profile, setProfile] = useState<ProfileData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignore localStorage errors
    }
    return DEFAULT_PROFILE;
  });

  const [isSavedIndicator, setIsSavedIndicator] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setProfile(JSON.parse(saved));
      }
    } catch {
      // Ignore
    }
  }, []);

  const saveProfile = (data: ProfileData) => {
    setProfile(data);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setIsSavedIndicator(true);
      setTimeout(() => {
        setIsSavedIndicator(false);
      }, 2500);
    } catch (e) {
      console.error('Failed to save profile to localStorage', e);
    }
  };

  const clearProfile = () => {
    const empty: ProfileData = {
      fullName: '',
      phone: '',
      email: '',
    };
    setProfile(empty);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return {
    profile,
    saveProfile,
    clearProfile,
    showSavedIndicator: isSavedIndicator,
  };
}
