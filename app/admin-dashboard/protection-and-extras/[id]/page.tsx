"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { imageField } from "@/lib/data-url";
import DashboardLoading from "@/components/admin/dashboard-loading";
import ProtectionExtraForm from "@/components/admin-dashboard/protection-and-extras/pe-crud-form";

export default function EditOffer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const readOnly = searchParams.get("readonly") === "1";
  const { id } = useParams();
  const offerId = Array.isArray(id) ? id[0] : id;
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOfferData = async () => {
      if (!offerId) {
        console.error("No offer ID provided in the query.");
        return;
      }

      try {
        const response = await fetch(`/api/offers/${offerId}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Fetch failed");

        setOfferData({
          offerDetail: data.offer_name || "",
          price: data.price?.toString() || "",
          type:
            data.type === "Extras" &&
            data.description === null &&
            data.image_url === null
              ? "Extras (Baby Seats)"
              : data.type || "Protection",
          availability: data.availability ? "Available" : "Not Available",
          description: data.description || "",
          offerImage: data.image_url || null,
        });
      } catch (error) {
        console.error("Error fetching offer data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOfferData();
  }, [offerId]);

  const handleFormSubmit = async (formData: typeof offerData) => {
    console.log("Submitted Data:", formData);

    try {
      const response = await fetch(`/api/offers/${offerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          offer_name: formData.offerDetail,
          price: parseFloat(formData.price),
          type:
            formData.type === "Extras (Baby Seats)" ? "Extras" : formData.type,
          availability: formData.availability === "Available",
          description: formData.description,
          image_url: await imageField(formData.offerImage),
        }),
      });
      const updatedOffer = await response.json();
      if (!response.ok) {
        throw new Error(updatedOffer.error || "Failed to update offer");
      }

      console.log("Offer updated successfully:", updatedOffer);
      alert("Offer updated successfully!");
      router.push("/admin-dashboard/protection-and-extras");
    } catch (error) {
      console.error("Error updating offer data:", error);
      alert("Failed to update offer. Please try again.");
    }
  };

  if (loading) return <DashboardLoading />;

  return (
    <div className="flex h-full flex-col gap-8 bg-[#F9F9F9] p-8">
      <div className="text-[24px]">{readOnly ? "View Offer" : "Edit Offer"}</div>
      <div className="flex w-full gap-6 rounded-md bg-white p-8">
        <ProtectionExtraForm
          initialValues={offerData}
          onSubmit={handleFormSubmit}
          readOnly={readOnly}
          onClose={() => router.push("/admin-dashboard/protection-and-extras")}
        />
      </div>
    </div>
  );
}
