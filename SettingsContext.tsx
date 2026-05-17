import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

const API_BASE = `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

export interface AppSettings {
  id: number;
  storeName: string;
  storeNameEn: string | null;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  socialInstagram: string | null;
  socialTwitter: string | null;
  socialFacebook: string | null;
  socialWhatsapp: string | null;
  aboutTitle: string;
  aboutContent: string;
  ownerName: string;
  ownerBio: string | null;
  ownerPhotoUrl: string | null;
  storeDeliveryFee: number;
  storeMinOrder: number;
  storeCurrency: string;
  storeIsOpen: boolean;
  updatedAt: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface Announcement {
  id: number;
  message: string;
  type: string;
  isActive: boolean;
  expiresAt: string | null;
  createdAt: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  id: 1,
  storeName: "ننمو معاً",
  storeNameEn: "Nanmoo Plants",
  contactEmail: "info@nanmoo.com",
  contactPhone: "+966500000000",
  contactAddress: "الرياض، المملكة العربية السعودية",
  socialInstagram: "@nanmoo_plants",
  socialTwitter: "@nanmoo_sa",
  socialFacebook: null,
  socialWhatsapp: "+966500000000",
  aboutTitle: "عن ننمو معاً",
  aboutContent: "متجر متخصص في النباتات المنزلية وكل ما يتعلق بالعناية بها.",
  ownerName: "أحمد محمد",
  ownerBio: null,
  ownerPhotoUrl: null,
  storeDeliveryFee: 15,
  storeMinOrder: 50,
  storeCurrency: "ريال",
  storeIsOpen: true,
  updatedAt: new Date().toISOString(),
};

interface SettingsContextType {
  settings: AppSettings;
  banners: Banner[];
  announcements: Announcement[];
  isLoading: boolean;
  refresh: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: DEFAULT_SETTINGS,
  banners: [],
  announcements: [],
  isLoading: false,
  refresh: async () => {},
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const [settingsRes, bannersRes, announcementsRes] = await Promise.all([
        fetch(`${API_BASE}/settings`),
        fetch(`${API_BASE}/settings/banners`),
        fetch(`${API_BASE}/settings/announcements`),
      ]);

      if (settingsRes.ok) {
        const data = await settingsRes.json();
        setSettings(data);
      }
      if (bannersRes.ok) {
        const data = await bannersRes.json();
        setBanners(data.filter((b: Banner) => b.isActive));
      }
      if (announcementsRes.ok) {
        const data = await announcementsRes.json();
        const now = new Date();
        setAnnouncements(
          data.filter((a: Announcement) => {
            if (!a.isActive) return false;
            if (a.expiresAt && new Date(a.expiresAt) < now) return false;
            return true;
          })
        );
      }
    } catch {
      // Use defaults on network failure
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
    // Refresh every 60 seconds for live updates
    const interval = setInterval(fetchSettings, 60000);
    return () => clearInterval(interval);
  }, [fetchSettings]);

  return (
    <SettingsContext.Provider value={{ settings, banners, announcements, isLoading, refresh: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
