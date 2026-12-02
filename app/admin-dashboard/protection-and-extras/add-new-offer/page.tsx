"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { imageField } from "@/lib/data-url";
import ProtectionExtraForm from "@/components/admin-dashboard/protection-and-extras/pe-crud-form";

export default function AddNewOffer() {
  const router = useRouter();

  const [offerData, setOfferData] = useState<{
    offerDetail: string;
    price: string;
    type: string;
    availability: string;
    description: string;
    offerImage?: string | File | null;
  }>({
    offerDetail: "",
    price: "",
    type: "Protection",
    availability: "Not Available",
    description: "",
    offerImage: null,
  });

  const handleFormSubmit = async (formData: typeof offerData) => {
    try {

      const newOfferData = {
        offer_name: formData.offerDetail,
        price: parseFloat(formData.price),
        type: formData.type,
        availability: formData.availability === "Available",
        description: formData.description,
        image_url: await imageField(formData.offerImage),
      };

      const response = await fetch("/api/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOfferData),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Insert failed");
      }

      alert("Offer added successfully!");
      router.push("/admin-dashboard/protection-and-extras/");
    } catch (error) {
      console.error("Error adding offer:", error);
      alert("Failed to add the offer. Please try again.");
    }
  };

  return (
    <div className="flex h-full flex-col gap-8 bg-[#F9F9F9] p-8">
      <div className="text-[24px]">Add New Offer</div>
      <div className="flex w-full gap-6 rounded-md bg-white p-8">
        <ProtectionExtraForm
          initialValues={offerData}
          onSubmit={handleFormSubmit}
        />
      </div>
    </div>
  );
}
