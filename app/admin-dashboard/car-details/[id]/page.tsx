"use client";

import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import DashboardLoading from "@/components/admin/dashboard-loading";
import CarForm from "@/components/admin-dashboard/car-details/car-crud-form";
import { imageField } from "@/lib/data-url";
import { useCarStore } from "@/store/car-store";

export default function EditCar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const readOnly = searchParams.get("readonly") === "1";
  const { id } = useParams();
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
  const [loading, setLoading] = useState(true);
  const carId = Array.isArray(id) ? id[0] : id;

  useEffect(() => {
    if (carId) {
      fetchCarData(carId);
    }
  }, [carId]);

  const fetchCarData = async (carId: string) => {
    try {
      const response = await fetch(`/api/cars/${carId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Fetch failed");

      setCarData({
        carModel: data.car_model,
        carType: data.car_type,
        availability: data.availability ? "Available" : "Not Available",
        doors: data.doors.toString(),
        passengers: data.passengers.toString(),
        luggage: data.luggage.toString(),
        grabAndDrive: data.grab_and_drive.toString(),
        completeFeeRate: data.complete_fee_rate.toString(),
        packedToTheBrim: data.packed_to_the_brim.toString(),
        vehicleImage: data.car_image || null,
      });
      setLoading(false);
    } catch (error) {
      console.error("Error fetching car data:", error);
      setLoading(false);
    }
  };

  const handleFormSubmit = async (formData: typeof carData) => {
    console.log("Submitted Data:", formData);
  
    try {
      const response = await fetch(`/api/cars/${carId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          car_model: formData.carModel,
          car_type: formData.carType,
          availability: formData.availability === "Available",
          doors: parseInt(formData.doors),
          passengers: parseInt(formData.passengers),
          luggage: parseInt(formData.luggage),
          grab_and_drive: parseFloat(formData.grabAndDrive),
          complete_fee_rate: parseFloat(formData.completeFeeRate),
          packed_to_the_brim: parseFloat(formData.packedToTheBrim),
          car_image: await imageField(formData.vehicleImage),
        }),
      });
      const updatedCar = await response.json();
      if (!response.ok) {
        throw new Error(updatedCar.error || "Failed to update car data");
      }
  
      useCarStore.getState().updateCar(updatedCar);
  
      alert("Car updated successfully!");
      router.push("/admin-dashboard/car-details");
    } catch (error) {
      console.error("Error updating car data:", error);
      alert("Failed to update car. Please try again.");
    }
  };
  
  

  if (loading) return <DashboardLoading />;

  return (
    <div className="flex h-full flex-col gap-8 bg-[#F9F9F9] p-8">
      <div className="text-[24px]">
        {readOnly ? "View Vehicle Categories" : "Edit Vehicle Categories"}
      </div>
      <div className="flex w-full gap-6 rounded-md bg-white p-8">
        <CarForm
          initialValues={carData}
          onSubmit={handleFormSubmit}
          readOnly={readOnly}
          onClose={() => router.push("/admin-dashboard/car-details")}
        />
      </div>
    </div>
  );
}
