import { Button, TextField } from "@mui/material";
import useLanguageStore from "@/store/useLanguageStore";
import { useState } from "react";

export default function EmailForm() {
  const { language } = useLanguageStore();
  const isRTL = language === "ar";

  const [formData, setFormData] = useState({
    message: "",
    email: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/customer-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setStatus("error");
        setError(
          data?.error ||
            (isRTL
              ? "تعذر إرسال الرسالة. حاول مرة أخرى."
              : "The message could not be sent. Try again."),
        );
        return;
      }
      setFormData({ message: "", email: "" });
      setStatus("sent");
    } catch {
      setStatus("error");
      setError(
        isRTL
          ? "تعذر إرسال الرسالة. حاول مرة أخرى."
          : "The message could not be sent. Try again.",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`mx-auto flex w-full max-w-2xl flex-col gap-4 ${isRTL ? "rtl" : "ltr"}`}
    >
      <TextField
        multiline
        rows={4}
        required
        value={formData.message}
        onChange={(e) =>
          setFormData((prev) => ({ ...prev, message: e.target.value }))
        }
        className="w-full"
        placeholder={isRTL ? "رسالتك" : "Your message"}
        inputProps={{
          style: {
            textAlign: isRTL ? "right" : "left",
          },
        }}
        dir={isRTL ? "rtl" : "ltr"}
      />
      <div
        className={`flex ${isRTL ? "flex-row-reverse" : "flex-row"} items-center gap-3`}
      >
        <TextField
          type="email"
          required
          size="small"
          value={formData.email}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, email: e.target.value }))
          }
          className="flex-1"
          placeholder={isRTL ? "البريد الإلكتروني" : "Email address"}
          inputProps={{
            style: {
              textAlign: isRTL ? "right" : "left",
            },
          }}
          dir={isRTL ? "rtl" : "ltr"}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={status === "sending"}
          className="h-10 min-w-[120px] !bg-primary-variant-2 text-white hover:!bg-primary-variant-2/90"
        >
          {status === "sending"
            ? isRTL
              ? "جارٍ الإرسال"
              : "SENDING"
            : isRTL
              ? "إرسال"
              : "SEND"}
        </Button>
      </div>
      {status === "sent" ? (
        <p className={`text-sm text-[#0E6B57] ${isRTL ? "text-right" : ""}`}>
          {isRTL ? "تم إرسال الرسالة. شكراً لك." : "Message sent. Thank you."}
        </p>
      ) : null}
      {status === "error" ? (
        <p className={`text-sm text-red-700 ${isRTL ? "text-right" : ""}`}>{error}</p>
      ) : null}
    </form>
  );
}
