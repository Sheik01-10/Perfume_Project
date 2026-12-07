import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { userApi } from '../services/api';

const PROFILE_STORAGE_KEY = 'fragrance_hub_ai_profile';

const DEFAULT_PROFILE = {
  preferredFamilies: [],
  preferredNotes: [],
  preferredIntensity: 'Balanced',
  genderPreference: 'All',
  budgetMax: 25000,
  skinProfile: {
    skinType: 'balanced',
    bodyHeat: 'moderate',
    skinPh: 'neutral',
    preferredFamily: 'Any',
  },
  recentlyViewedIds: [],
  priceAlerts: [], // array of product ids
  quizProfile: null,
  userReviews: {}, // { [productId]: [{ author, city, rating, text, createdAt }] }
};

const UserProfileContext = createContext(null);

export const UserProfileProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!saved) return DEFAULT_PROFILE;
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_PROFILE,
        ...parsed,
        skinProfile: {
          ...DEFAULT_PROFILE.skinProfile,
          ...(parsed.skinProfile || {}),
        },
      };
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  // Hydrate AI profile from MongoDB user document when signed in
  useEffect(() => {
    if (isAuthenticated && user?.aiProfile && Object.keys(user.aiProfile).length > 0) {
      setProfile((prev) => ({
        ...DEFAULT_PROFILE,
        ...prev,
        ...user.aiProfile,
        skinProfile: {
          ...DEFAULT_PROFILE.skinProfile,
          ...(prev.skinProfile || {}),
          ...(user.aiProfile.skinProfile || {}),
        },
      }));
    }
  }, [isAuthenticated, user?._id]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota issues
    }
  }, [profile]);

  const syncAiProfileToDb = useCallback(
    (nextProfile) => {
      if (!isAuthenticated) return;
      userApi.updateProfile({ aiProfile: nextProfile }).catch(() => {
        // Non-blocking background sync
      });
    },
    [isAuthenticated]
  );

  const recordProductView = useCallback((productId) => {
    if (!productId) return;
    setProfile((prev) => {
      if (prev.recentlyViewedIds[0] === productId) return prev;
      const next = [
        productId,
        ...prev.recentlyViewedIds.filter((id) => id !== productId),
      ].slice(0, 12);
      return { ...prev, recentlyViewedIds: next };
    });
  }, []);

  const updatePreferences = useCallback(
    (patch) => {
      setProfile((prev) => {
        const next = { ...prev, ...patch };
        syncAiProfileToDb(next);
        return next;
      });
    },
    [syncAiProfileToDb]
  );

  const updateSkinProfile = useCallback(
    (skinPatch) => {
      setProfile((prev) => {
        const next = {
          ...prev,
          skinProfile: { ...prev.skinProfile, ...skinPatch },
        };
        syncAiProfileToDb(next);
        return next;
      });
    },
    [syncAiProfileToDb]
  );

  const saveQuizProfile = useCallback(
    (quizData) => {
      setProfile((prev) => {
        const next = {
          ...prev,
          quizProfile: quizData,
          preferredFamilies: quizData?.dominantFamily
            ? [...new Set([quizData.dominantFamily, ...prev.preferredFamilies])].slice(0, 4)
            : prev.preferredFamilies,
          preferredIntensity: quizData?.intensity || prev.preferredIntensity,
        };
        syncAiProfileToDb(next);
        return next;
      });
    },
    [syncAiProfileToDb]
  );

  const togglePriceAlert = useCallback(
    (productId) => {
      setProfile((prev) => {
        const exists = prev.priceAlerts.includes(productId);
        const next = {
          ...prev,
          priceAlerts: exists
            ? prev.priceAlerts.filter((id) => id !== productId)
            : [productId, ...prev.priceAlerts],
        };
        syncAiProfileToDb(next);
        return next;
      });
    },
    [syncAiProfileToDb]
  );

  const addUserReview = useCallback(
    (productId, review) => {
      setProfile((prev) => {
        const existing = prev.userReviews?.[productId] || [];
        const next = {
          ...prev,
          userReviews: {
            ...prev.userReviews,
            [productId]: [
              {
                ...review,
                createdAt: new Date().toISOString(),
              },
              ...existing,
            ],
          },
        };
        syncAiProfileToDb(next);
        return next;
      });
    },
    [syncAiProfileToDb]
  );

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    syncAiProfileToDb(DEFAULT_PROFILE);
  }, [syncAiProfileToDb]);

  const value = useMemo(
    () => ({
      profile,
      recordProductView,
      updatePreferences,
      updateSkinProfile,
      saveQuizProfile,
      togglePriceAlert,
      addUserReview,
      resetProfile,
    }),
    [
      profile,
      recordProductView,
      updatePreferences,
      updateSkinProfile,
      saveQuizProfile,
      togglePriceAlert,
      addUserReview,
      resetProfile,
    ]
  );

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
};

export const useUserProfile = () => {
  const ctx = useContext(UserProfileContext);
  if (!ctx) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }
  return ctx;
};
