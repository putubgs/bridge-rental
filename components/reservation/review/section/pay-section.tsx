import { useFormik } from "formik";
import * as yup from "yup";
import IdForm from "../forms/id-form";
import PaymentForm from "../forms/payment-form";
import { useCallback, useEffect, useState } from "react";
import ProcessingDialog from "../dialogs/processing-dialog";
import SuccessDialog from "../dialogs/success-dialog";
import PaymentFailedDialog from "../dialogs/payment-failed-dialog";
import { Dayjs } from "dayjs";
import {
  PaymentFormValues,
  PaymentMethod,
  PendingCheckout,
  usePayStore,
} from "@/store/pay-store";
import { useRentDetailsStore } from "@/store/reservation-store";
import { useCarStore } from "@/store/car-store";
import { countDays } from "@/utils/utils";
import InvoiceDownloadComponent, {
  captureInvoicePdf,
} from "@/components/reservation/review/invoice/download-pdf";
import { noticeFromStores } from "@/lib/build-booking-notice";
import { notifyBooking } from "@/lib/booking-notice";
import { getDeliveryFee } from "@/lib/delivery-fee";
import {
  clearBookingSnapshot,
  saveBookingSnapshot,
} from "@/lib/booking-session";
import type { PaymentLookup } from "@/lib/payment-history";
import { BundleType } from "@/lib/enums";
import useLanguageStore from "@/store/useLanguageStore";

const emailRegex =
  /^[a-zA-Z0-9]+([._-][a-zA-Z0-9]+)*@[a-zA-Z0-9]+(-[a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/;

const validationSchema = yup.object().shape({
  firstName: yup.string().required("First name is required"),
  lastName: yup.string().required("Last name is required"),
  email: yup
    .string()
    .matches(emailRegex, "Invalid email format")
    .required("Email is required"),
  confirmEmail: yup
    .string()
    .matches(emailRegex, "Invalid email format")
    .oneOf([yup.ref("email"), ""], "Emails must match")
    .required("Confirm email is required"),
  dateOfBirth: yup.date().required("Date of birth is required"),
  phoneNumber: yup.string().required("Phone number is required"),
  idDocument: yup.string().required("ID document is required"),
  drivingLicense: yup.string().required("Driving license is required"),
  agreement: yup.boolean(),
  paymentMethod: yup.string().required("Payment status is required"),
});

const BILLING_FIELDS: { name: keyof PaymentFormValues; message: string }[] = [
  { name: "billingStreet", message: "Street address is required" },
  { name: "billingCity", message: "City is required" },
  { name: "billingState", message: "State / province is required" },
  { name: "billingCountry", message: "Country is required" },
  { name: "billingPostcode", message: "Postal code is required" },
];

// React strict mode runs effects twice; a payment result must only be
// verified once per redirect.
const handledResourcePaths = new Set<string>();

const tierLabels: Record<string, string> = {
  [BundleType.bundle1]: "GRAB AND DRIVE",
  [BundleType.bundle2]: "COMPLETE FEE RATE",
  [BundleType.bundle3]: "PACKED TO THE BRIM",
};

function buildBookingBody(
  values: PaymentFormValues,
  subtotal: number,
  discount: number,
) {
  const rent = useRentDetailsStore.getState();
  const car = useCarStore
    .getState()
    .carModels.find((vehicle) => vehicle.car_id === rent.car_id);
  const days = Math.max(
    1,
    countDays(
      rent.deliveryDate,
      rent.deliveryTime,
      rent.returnDate,
      rent.returnTime,
    ),
  );
  const combine = (
    date: typeof rent.deliveryDate,
    time: typeof rent.deliveryTime,
  ) =>
    date && time
      ? date.hour(time.hour()).minute(time.minute()).second(0).toISOString()
      : null;
  const catalog = [...rent.extras, ...rent.childrenExtras];
  const line = (name: string, serviceType: string, quantity: number) => {
    const offer = catalog.find((item) => item.offer_name === name);
    const pricePerDay = Number(offer?.price ?? 0);
    return {
      id: offer?.id ?? null,
      name,
      description: offer?.description ?? null,
      pricePerDay,
      quantity,
      serviceType,
      totalPrice: Number((pricePerDay * quantity * days).toFixed(2)),
    };
  };

  return {
    reservationData: {
      carModel: car?.car_model ?? "",
      deliveryLocation: rent.deliveryLocation,
      returnLocation: rent.returnLocation,
      deliveryAt: combine(rent.deliveryDate, rent.deliveryTime),
      returnAt: combine(rent.returnDate, rent.returnTime),
      pricingTier: rent.selected_bundle
        ? tierLabels[rent.selected_bundle] ?? rent.selected_bundle
        : null,
      subtotal,
      discount,
      services: [
        ...(rent.selected_protection
          ? [line(rent.selected_protection, "Protection", 1)]
          : []),
        ...rent.selected_extras.map((name) => line(name, "Extras", 1)),
        ...rent.selected_children_extras.map((name) =>
          line(name, "Extras", rent.childrenSeatsQuantity[name] || 1),
        ),
      ],
    },
    billingData: {
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      phone: values.phoneNumber,
      dateOfBirth: values.dateOfBirth
        ? values.dateOfBirth.format("YYYY-MM-DD")
        : null,
      idDocument: values.idDocument,
      drivingLicense: values.drivingLicense,
    },
  };
}

export default function PaySection() {
  const savePayment = usePayStore((state) => state.savePayment);
  const paymentReturn = usePayStore((state) => state.paymentReturn);
  const setPaymentReturn = usePayStore((state) => state.setPaymentReturn);
  const {
    totalBundlePrice,
    totalExtrasPrice,
    totalProtectionPrice,
    selected_bundle,
  } = useRentDetailsStore();

  const [isProcessingDialogOpen, setIsProcessingDialogOpen] = useState(false);
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [failureMessage, setFailureMessage] = useState<string | null>(null);
  const [isPaymentPending, setIsPaymentPending] = useState(false);
  const [checkout, setCheckout] = useState<PendingCheckout | null>(null);
  const [isStartingPayment, setIsStartingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [emailRequest, setEmailRequest] = useState<Parameters<
    typeof noticeFromStores
  >[0] | null>(null);

  const totalPrice =
    totalBundlePrice +
    totalExtrasPrice +
    totalProtectionPrice +
    getDeliveryFee(selected_bundle);
  const payNowAmount = (totalPrice * 0.95).toFixed(2);

  const formik = useFormik<PaymentFormValues>({
    initialValues: {
      firstName: "",
      lastName: "",
      email: "",
      confirmEmail: "",
      dateOfBirth: null as Dayjs | null,
      phoneNumber: "",
      idDocument: "",
      drivingLicense: "",
      agreement: false,
      billingStreet: "",
      billingCity: "",
      billingState: "",
      billingCountry: "JO",
      billingPostcode: "",
      paymentMethod: "" as PaymentMethod,
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      savePayment({
        ...values,
        cardLast4: "",
        cardExpiry: "",
        paymentReference: "",
      });
      if (values.paymentMethod === PaymentMethod.PAYLATER) {
        try {
          const response = await fetch("/api/bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(buildBookingBody(values, totalPrice, 0)),
          });
          const saved = await response.json();
          if (!response.ok) {
            setPaymentError(saved.error ?? "The booking could not be saved.");
            return;
          }
        } catch {
          setPaymentError("Network error. Please try again.");
          return;
        }
        setEmailRequest({
          outcome: "pay_later",
          paymentMethod: "PAY LATER",
          customer: {
            firstName: values.firstName,
            lastName: values.lastName,
            email: values.email,
            phone: values.phoneNumber,
          },
        });
      }
      setIsProcessingDialogOpen(true);

      setTimeout(() => {
        setIsProcessingDialogOpen(false);
        setIsSuccessDialogOpen(true);
      }, 5000);
    },
  });

  const handlePayNow = async () => {
    setPaymentError(null);
    const values = { ...formik.values, paymentMethod: PaymentMethod.PAYNOW };
    await formik.setFieldValue("paymentMethod", PaymentMethod.PAYNOW, false);

    const errors: Record<string, string> = {
      ...((await formik.validateForm(values)) as Record<string, string>),
    };
    for (const field of BILLING_FIELDS) {
      if (!String(values[field.name] ?? "").trim()) {
        errors[field.name] = field.message;
      }
    }
    delete errors.agreement;
    formik.setErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsStartingPayment(true);
    try {
      const snapshots = buildBookingBody(
        values,
        totalPrice,
        Number((totalPrice - Number(payNowAmount)).toFixed(2)),
      );
      const response = await fetch("/api/payment/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: payNowAmount,
          customer: {
            email: values.email,
            givenName: values.firstName,
            surname: values.lastName,
          },
          billing: {
            street1: values.billingStreet,
            city: values.billingCity,
            state: values.billingState,
            country: values.billingCountry,
            postcode: values.billingPostcode,
          },
          ...snapshots,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.checkoutId) {
        setPaymentError(data.error ?? "Payment could not be started.");
        return;
      }

      const pendingCheckout: PendingCheckout = {
        checkoutId: data.checkoutId,
        merchantTransactionId: data.merchantTransactionId,
        amount: data.amount,
      };
      saveBookingSnapshot(pendingCheckout, values);
      setCheckout(pendingCheckout);
    } catch {
      setPaymentError("Network error. Please try again.");
    } finally {
      setIsStartingPayment(false);
    }
  };

  const handlePayLater = async () => {
    await formik.setFieldValue("paymentMethod", PaymentMethod.PAYLATER);
    await formik.submitForm();
  };

  const language = useLanguageStore((state) => state.language);
  const handleBeforeCardSubmit = useCallback(() => {
    if (!formik.values.agreement) {
      formik.setFieldError(
        "agreement",
        language === "ar"
          ? "يجب الموافقة على الشروط"
          : "You must agree to the terms",
      );
      return false;
    }
    if (checkout) saveBookingSnapshot(checkout, formik.values);
    return true;
  }, [checkout, formik, language]);

  const cancelCheckout = useCallback((message?: string) => {
    clearBookingSnapshot();
    setCheckout(null);
    setPaymentError(message ?? null);
  }, []);

  useEffect(() => {
    if (!paymentReturn) return;
    const { resourcePath, checkout: paidCheckout, formValues, vehicle } =
      paymentReturn;
    if (handledResourcePaths.has(resourcePath)) return;
    handledResourcePaths.add(resourcePath);

    formik.setValues(formValues, false);
    window.history.replaceState(null, "", "/reservation/review");
    setIsProcessingDialogOpen(true);

    const verify = async () => {
      try {
        let payment: PaymentLookup & { error?: string } | null = null;
        for (let attempt = 0; attempt < 8; attempt += 1) {
          const response = await fetch(
            `/api/payment/status?checkoutId=${encodeURIComponent(paidCheckout.checkoutId)}&resourcePath=${encodeURIComponent(resourcePath)}`,
          );
          payment = await response.json();
          if (
            payment?.status === "completed" ||
            payment?.status === "failed" ||
            payment?.status === "missing"
          ) {
            break;
          }
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
        if (!payment) {
          setFailureMessage(
            "We could not confirm your payment. Please contact us before trying again.",
          );
          return;
        }

        const customer = {
          firstName: formValues.firstName,
          lastName: formValues.lastName,
          email: formValues.email,
          phone: formValues.phoneNumber,
        };
        const expiryYear = payment.card?.expiryYear ?? "";
        const cardExpiry = payment.card?.expiryMonth
          ? `${payment.card.expiryMonth}/${expiryYear.slice(-2)}`
          : "";

        if (payment.status === "completed") {
          savePayment({
            ...formValues,
            paymentMethod: PaymentMethod.PAYNOW,
            cardLast4: payment.card?.last4Digits ?? "",
            cardExpiry,
            paymentReference: payment.paymentId ?? "",
          });
          setEmailRequest({
            outcome: "success",
            paymentMethod: "PAY NOW",
            resourcePath,
            merchantTransactionId: paidCheckout.merchantTransactionId,
            cardLast4: payment.card?.last4Digits ?? "",
            cardExpiry,
            paymentReference: payment.paymentId ?? "",
            resultCode: payment.code,
            vehicle,
            customer,
          });
          clearBookingSnapshot();
          setIsSuccessDialogOpen(true);
        } else if (
          payment.status === "pending" ||
          payment.status === "processing"
        ) {
          savePayment({
            ...formValues,
            paymentMethod: PaymentMethod.PAYNOW,
            cardLast4: payment.card?.last4Digits ?? "",
            cardExpiry,
            paymentReference: payment.paymentId ?? "",
          });
          setEmailRequest({
            outcome: "pending",
            paymentMethod: "PAY NOW",
            resourcePath,
            merchantTransactionId: paidCheckout.merchantTransactionId,
            cardLast4: payment.card?.last4Digits ?? "",
            cardExpiry,
            paymentReference: payment.paymentId ?? "",
            resultCode: payment.code,
            vehicle,
            customer,
          });
          setIsPaymentPending(true);
          setFailureMessage(
            "Your bank is still processing this payment. Please do not pay again; contact us and quote reference " +
              paidCheckout.merchantTransactionId +
              ".",
          );
        } else {
          savePayment({
            ...formValues,
            paymentMethod: PaymentMethod.PAYNOW,
            cardLast4: payment.card?.last4Digits ?? "",
            cardExpiry,
            paymentReference: payment.paymentId ?? "",
          });
          setEmailRequest({
            outcome: "failed",
            paymentMethod: "PAY NOW",
            resourcePath,
            merchantTransactionId: paidCheckout.merchantTransactionId,
            cardLast4: payment.card?.last4Digits ?? "",
            cardExpiry,
            paymentReference: payment.paymentId ?? "",
            resultCode: payment.code,
            vehicle,
            customer,
          });
          clearBookingSnapshot();
          setFailureMessage(
            `${payment.description || payment.error || "Your card was declined."} Please try again or use another card.`,
          );
        }
      } catch {
        setFailureMessage(
          "We could not confirm your payment. Please contact us before trying again.",
        );
      } finally {
        setIsProcessingDialogOpen(false);
        setPaymentReturn(null);
      }
    };

    verify();
  }, [paymentReturn]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!emailRequest) return;
    const request = emailRequest;
    setEmailRequest(null);
    void (async () => {
      let invoicePdf = "";
      if (request.outcome !== "failed") {
        try {
          invoicePdf = await captureInvoicePdf(false);
        } catch (error) {
          console.error("Invoice PDF was not created", error);
        }
      }
      await notifyBooking({ ...noticeFromStores(request), invoicePdf });
    })();
  }, [emailRequest]);

  return (
    <section className="mt-5 space-y-5">
      <IdForm formik={formik} />
      <PaymentForm
        formik={formik}
        handlePayNow={handlePayNow}
        handlePayLater={handlePayLater}
        checkout={checkout}
        isStartingPayment={isStartingPayment}
        paymentError={paymentError}
        onEditBilling={() => cancelCheckout()}
        onWidgetError={cancelCheckout}
        onBeforeCardSubmit={handleBeforeCardSubmit}
      />
      <ProcessingDialog
        open={isProcessingDialogOpen}
        email={formik.values["email"]}
      />
      <SuccessDialog
        open={isSuccessDialogOpen}
        handleClose={() => {}}
        email={formik.values["email"]}
      />
      <InvoiceDownloadComponent variant="document" />
      <PaymentFailedDialog
        open={Boolean(failureMessage)}
        message={failureMessage ?? ""}
        pending={isPaymentPending}
        handleClose={() => {
          setFailureMessage(null);
          setIsPaymentPending(false);
        }}
      />
    </section>
  );
}
