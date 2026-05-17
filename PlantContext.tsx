import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Plant, GrowthLog, SAMPLE_PLANTS } from "@/constants/mockData";

interface PlantContextType {
  plants: Plant[];
  addPlant: (plant: Omit<Plant, "id" | "addedAt" | "growthLogs">) => void;
  updatePlant: (id: string, updates: Partial<Plant>) => void;
  deletePlant: (id: string) => void;
  waterPlant: (id: string) => void;
  addGrowthLog: (plantId: string, log: Omit<GrowthLog, "id">) => void;
  getPlantsNeedingWater: () => Plant[];
  isLoaded: boolean;
}

const PlantContext = createContext<PlantContextType | null>(null);

const STORAGE_KEY = "@plants";

export function PlantProvider({ children }: { children: React.ReactNode }) {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setPlants(JSON.parse(stored));
        } else {
          setPlants(SAMPLE_PLANTS);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_PLANTS));
        }
      } catch {
        setPlants(SAMPLE_PLANTS);
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  const save = useCallback(async (updated: Plant[]) => {
    setPlants(updated);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  }, []);

  const addPlant = useCallback((plant: Omit<Plant, "id" | "addedAt" | "growthLogs">) => {
    const newPlant: Plant = {
      ...plant,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      addedAt: new Date().toISOString(),
      growthLogs: [],
    };
    setPlants((prev) => {
      const updated = [newPlant, ...prev];
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const updatePlant = useCallback((id: string, updates: Partial<Plant>) => {
    setPlants((prev) => {
      const updated = prev.map((p) => (p.id === id ? { ...p, ...updates } : p));
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const deletePlant = useCallback((id: string) => {
    setPlants((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const waterPlant = useCallback((id: string) => {
    setPlants((prev) => {
      const updated = prev.map((p) => {
        if (p.id !== id) return p;
        const next = new Date();
        next.setDate(next.getDate() + p.wateringFrequency);
        return {
          ...p,
          lastWatered: new Date().toISOString(),
          nextWatering: next.toISOString(),
          health: "good" as const,
        };
      });
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const addGrowthLog = useCallback((plantId: string, log: Omit<GrowthLog, "id">) => {
    const newLog: GrowthLog = {
      ...log,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    };
    setPlants((prev) => {
      const updated = prev.map((p) =>
        p.id === plantId ? { ...p, growthLogs: [...p.growthLogs, newLog] } : p
      );
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const getPlantsNeedingWater = useCallback(() => {
    const now = new Date();
    return plants.filter((p) => new Date(p.nextWatering) <= now);
  }, [plants]);

  return (
    <PlantContext.Provider
      value={{ plants, addPlant, updatePlant, deletePlant, waterPlant, addGrowthLog, getPlantsNeedingWater, isLoaded }}
    >
      {children}
    </PlantContext.Provider>
  );
}

export function usePlants() {
  const ctx = useContext(PlantContext);
  if (!ctx) throw new Error("usePlants must be used within PlantProvider");
  return ctx;
}
