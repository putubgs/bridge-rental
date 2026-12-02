import { create } from "zustand";

interface CarStore {
  carModels: any[];
  carTypes: string[];
  fetchCars: () => Promise<void>;
  addCar: (car: any) => void;
  updateCar: (updatedCar: any) => void;
}

export const useCarStore = create<CarStore>((set) => ({
  carModels: [],
  carTypes: [],
  fetchCars: async () => {
    try {
      const response = await fetch("/api/cars");
      if (!response.ok) throw new Error("Failed to fetch car data");
      const data = await response.json();

      const carTypes = Array.from(
        new Set(
          (data as { car_type?: string }[])
            .map((car) => car.car_type)
            .filter((type): type is string => Boolean(type)),
        ),
      );

      set({ carModels: data || [], carTypes });
    } catch (err) {
      console.error("Failed to fetch car data:", err);
    }
  },
  addCar: (newCar) => {
    if (!newCar?.car_type) {
      console.error("Invalid car data: Missing car_type");
      return;
    }

    set((state) => ({
      carModels: [...state.carModels, newCar],
      carTypes: Array.from(
        new Set([...state.carTypes, newCar.car_type].filter(Boolean)),
      ),
    }));
  },
  updateCar: (updatedCar) => {
    if (!updatedCar?.car_type) {
      console.error("Invalid car data: Missing car_type");
      return;
    }

    set((state) => {
      const existingCarIndex = state.carModels.findIndex(
        (car) => car.car_id === updatedCar.car_id,
      );
      const updatedCarModels = [...state.carModels];

      if (existingCarIndex >= 0) {
        updatedCarModels[existingCarIndex] = updatedCar;
      } else {
        updatedCarModels.push(updatedCar);
      }

      const updatedCarTypes = Array.from(
        new Set(updatedCarModels.map((car) => car.car_type).filter(Boolean)),
      );

      return { carModels: updatedCarModels, carTypes: updatedCarTypes };
    });
  },
}));
