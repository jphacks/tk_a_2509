import React, { createContext, useContext, useEffect, useState } from 'react';

const FamilyContext = createContext(null);

export function FamilyProvider({ children }) {
  const [familyId, setFamilyId] = useState(() => {
    try {
      return localStorage.getItem('familyId') || null;
    } catch (e) {
      return null;
    }
  });

  const [userId, setUserId] = useState(() => {
    try {
      return localStorage.getItem('userId') || null;
    } catch (e) {
      return null;
    }
  });

  const [userProfile, setUserProfile] = useState(() => {
    try {
      const raw = localStorage.getItem('userProfile');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  });

  const [familyInfo, setFamilyInfo] = useState(null);

  useEffect(() => {
    try {
      if (familyId) {
        localStorage.setItem('familyId', familyId);
      } else {
        localStorage.removeItem('familyId');
      }
    } catch (e) {
      // ignore storage errors
    }
  }, [familyId]);

  useEffect(() => {
    try {
      if (userId) localStorage.setItem('userId', userId);
      else localStorage.removeItem('userId');
    } catch (e) {
      // ignore
    }
  }, [userId]);

  useEffect(() => {
    try {
      if (userProfile) localStorage.setItem('userProfile', JSON.stringify(userProfile));
      else localStorage.removeItem('userProfile');
    } catch (e) {
      // ignore storage errors
    }
  }, [userProfile]);

  const value = {
    familyId,
    setFamilyId,
    userId,
    setUserId,
    userProfile,
    setUserProfile,
    familyInfo,
    setFamilyInfo,
  };

  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>;
}

export function useFamily() {
  const ctx = useContext(FamilyContext);
  if (!ctx) {
    throw new Error('useFamily must be used within FamilyProvider');
  }
  return ctx;
}

export default FamilyContext;
