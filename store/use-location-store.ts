import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface LocationState {
  location: string;
  setLocation: (text: string) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      location: 'Москва',
      setLocation: (text) => set({ location: text }),
      clearLocation: () => set({ location: '' }),
    }),
    {
      name: 'location-storage',
      skipHydration: true,
    }
  )
);
