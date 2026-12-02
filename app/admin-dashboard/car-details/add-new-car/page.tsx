"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import CarForm from "@/components/admin-dashboard/car-details/car-crud-form";
import { imageField } from "@/lib/data-url";
import { useCarStore } from "@/store/car-store";

export default function AddNewCar() {
  const router = useRouter();
  const [carData, setCarData] = useState<{
    carModel: string;
    carType: string;
    availability: string;
    doors: string;
    passengers: string;
    luggage: string;
    grabAndDrive: string;
    completeFeeRate: string;
    packedToTheBrim: string;
    vehicleImage?: string | File | null;
  }>({
    carModel: "",
    carType: "",
    availability: "Not Available",
    doors: "",
    passengers: "",
    luggage: "",
    grabAndDrive: "",
    completeFeeRate: "",
    packedToTheBrim: "",
    vehicleImage: null,
  });

  const handleFormSubmit = async (formData: typeof carData) => {
    try {
      if (!formData.carType) {
        alert("Car Type is required. Please fill it in.");
        return;
      }

      const newCarData = {
        car_model: formData.carModel,
        car_type: formData.carType,
        availability: formData.availability === "Available",
        doors: parseInt(formData.doors) || 0,
        passengers: parseInt(formData.passengers) || 0,
        luggage: parseInt(formData.luggage) || 0,
        grab_and_drive: parseFloat(formData.grabAndDrive) || 0,
        complete_fee_rate: parseFloat(formData.completeFeeRate) || 0,
        packed_to_the_brim: parseFloat(formData.packedToTheBrim) || 0,
        car_image: await imageField(formData.vehicleImage),
      };

      const response = await fetch("/api/cars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCarData),
      });
      const insertedData = await response.json();
      if (!response.ok) throw new Error(insertedData.error || "Insert failed");

      useCarStore.getState().addCar(insertedData);

      alert("Car added successfully!");
      router.push("/admin-dashboard/car-details");
    } catch (error) {
      console.error("Error adding car:", error);
      alert("Failed to add car. Please try again.");
    }
  };

  return (
    <div className="flex h-full flex-col gap-8 bg-[#F9F9F9] p-8">
      <div className="text-[24px]">Add New Car</div>
      <div className="flex w-full gap-6 rounded-md bg-white p-8">
        <CarForm initialValues={carData} onSubmit={handleFormSubmit} />
      </div>
    </div>
  );
}
