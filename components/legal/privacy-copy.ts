import type { LegalCopy } from "@/components/legal/legal-document";

const email = {
  href: "mailto:info@bridgerentalcar.com",
  label: "info@bridgerentalcar.com",
  external: true,
};

const hyperpay = {
  href: "https://www.hyperpay.com/privacy-policy",
  label: "https://www.hyperpay.com/privacy-policy",
  external: true,
};

export const privacyEnglish: LegalCopy = {
  title: "Privacy Policy",
  updated: "Last Updated: December 2026",
  contentsTitle: "Table of Contents",
  contentsClassName: "text-sm",
  emailLabel: "Email:",
  contactTitle: "Contact",
  contents: [
    { id: "section-1", label: "Who this notice covers" },
    { id: "section-2", label: "How to reach Bridge" },
    { id: "section-3", label: "How booking data is stored" },
    { id: "section-4", label: "What the reservation collects" },
    { id: "section-5", label: "Passport, identity document, and driving license" },
    { id: "section-6", label: "Card payment" },
    { id: "section-7", label: "Booking email" },
    { id: "section-8", label: "Customer messages" },
    { id: "section-9", label: "How long a booking is kept" },
    { id: "section-10", label: "Asking about your data" },
    { id: "section-11", label: "Changes to this policy" },
  ],
  sections: [
    {
      id: "section-1",
      title: "1. Who this notice covers",
      blocks: [
        {
          type: "p",
          parts: [
            "This notice is for people who visit bridgerentalcar.com, for people who submit a car reservation, and for people who send a message from the contact page. Bridge Rent-A-Car uses the details of a reservation to rent a car and to contact the guest about that rental.",
          ],
        },
        {
          type: "p",
          parts: [
            "There is no customer account. A guest does not sign in. Only a Bridge admin signs in, and that sign-in is used to open the booking dashboard.",
          ],
        },
      ],
    },
    {
      id: "section-2",
      title: "2. How to reach Bridge",
      blocks: [
        { type: "contact" },
        {
          type: "p",
          parts: [
            "The rental agreement is described in the ",
            { href: "/terms-of-service", label: "Terms of Service" },
            ".",
          ],
        },
      ],
    },
    {
      id: "section-3",
      title: "3. How booking data is stored",
      blocks: [
        {
          type: "p",
          parts: [
            "Bridge stores a reservation in its own database when a card payment is confirmed or when the guest chooses pay later. The record includes the trip, the price, the payment method, and the payment status. Catalog photos of cars and extras are stored with those catalog items. A guest document is stored with the booking it belongs to.",
          ],
        },
      ],
    },
    {
      id: "section-4",
      title: "4. What the reservation collects",
      blocks: [
        { type: "p", parts: ["The reservation form collects:"] },
        {
          type: "ul",
          items: [
            "First name and last name",
            "Email address and phone number",
            "Date of birth",
            "A passport or identity-document image",
            "A driving-license image",
            "Delivery place and time, and return place and time",
            "The selected car and bundle",
            "Selected protection and extras",
            "The price, any pay-now discount, the payment method, and the payment status",
          ],
        },
        {
          type: "p",
          parts: [
            "Bridge uses the date of birth to show the guest's age on the booking. The phone number is stored with the booking so Bridge can reach the guest about delivery.",
          ],
        },
      ],
    },
    {
      id: "section-5",
      title: "5. Passport, identity document, and driving license",
      blocks: [
        {
          type: "p",
          parts: [
            "The passport or identity document and the driving license are saved with the booking. They are opened from the admin booking screen. Only an admin who has signed in can open that screen.",
          ],
        },
      ],
    },
    {
      id: "section-6",
      title: "6. Card payment",
      blocks: [
        {
          type: "p",
          parts: [
            "A card payment is handled by HyperPay. Bridge stores the payment method and the payment status on the booking. Bridge does not store the card number.",
          ],
        },
        {
          type: "p",
          parts: [
            "HyperPay describes its own handling of payment data in its privacy policy at ",
            hyperpay,
            ".",
          ],
        },
      ],
    },
    {
      id: "section-7",
      title: "7. Booking email",
      blocks: [
        {
          type: "p",
          parts: [
            "After a reservation is submitted, Bridge sends a booking email to the guest's address. The email states the result of the payment and includes the rental details needed to recognise the booking. Pay later, a confirmed card payment, a payment that is still processing, and a payment that was not completed each produce their own message.",
          ],
        },
      ],
    },
    {
      id: "section-8",
      title: "8. Customer messages",
      blocks: [
        {
          type: "p",
          parts: [
            "The contact page asks for a message and an email address. Bridge stores that message so it can be read and answered.",
          ],
        },
        {
          type: "p",
          parts: [
            "Only an admin who has signed in can read, change, or delete a customer message. A guest cannot open the list of messages. A message remains until an admin deletes it.",
          ],
        },
      ],
    },
    {
      id: "section-9",
      title: "9. How long a booking is kept",
      blocks: [
        {
          type: "p",
          parts: [
            "A booking remains in the booking history until Bridge deletes it.",
          ],
        },
      ],
    },
    {
      id: "section-10",
      title: "10. Asking about your data",
      blocks: [
        {
          type: "p",
          parts: [
            "A guest can ask what Bridge holds about a reservation, or ask Bridge to correct it, by emailing ",
            email,
            ". Include the name and email used on the booking so Bridge can find the record.",
          ],
        },
      ],
    },
    {
      id: "section-11",
      title: "11. Changes to this policy",
      blocks: [
        {
          type: "p",
          parts: [
            "Bridge may update this policy. The new text is published on this page, and the Last Updated line shows when it changed.",
          ],
        },
      ],
    },
  ],
};

export const privacyArabic: LegalCopy = {
  title: "سياسة الخصوصية",
  updated: "آخر تحديث: ديسمبر 2026",
  contentsTitle: "المحتويات",
  contentsClassName: "text-sm",
  emailLabel: "البريد الإلكتروني:",
  contactTitle: "التواصل",
  contents: [
    { id: "section-1", label: "من يشملهم هذا الإشعار" },
    { id: "section-2", label: "كيفية التواصل مع Bridge" },
    { id: "section-3", label: "كيف تُحفظ بيانات الحجز" },
    { id: "section-4", label: "ما الذي يجمعه الحجز" },
    { id: "section-5", label: "جواز السفر ووثيقة الهوية ورخصة القيادة" },
    { id: "section-6", label: "الدفع بالبطاقة" },
    { id: "section-7", label: "رسالة الحجز" },
    { id: "section-8", label: "رسائل العملاء" },
    { id: "section-9", label: "مدة الاحتفاظ بالحجز" },
    { id: "section-10", label: "الاستفسار عن بياناتك" },
    { id: "section-11", label: "التغييرات على هذه السياسة" },
  ],
  sections: [
    {
      id: "section-1",
      title: "1. من يشملهم هذا الإشعار",
      blocks: [
        {
          type: "p",
          parts: [
            "هذا الإشعار للأشخاص الذين يزورون bridgerentalcar.com وللأشخاص الذين يرسلون حجز سيارة وللأشخاص الذين يرسلون رسالة من صفحة التواصل. تستخدم Bridge Rent-A-Car تفاصيل الحجز لتأجير سيارة وللتواصل مع الضيف بشأن ذلك الإيجار.",
          ],
        },
        {
          type: "p",
          parts: [
            "لا يوجد حساب للعميل. الضيف لا يسجّل الدخول. وحده مسؤول Bridge يسجّل الدخول، ويُستخدم تسجيل الدخول هذا لفتح لوحة الحجوزات.",
          ],
        },
      ],
    },
    {
      id: "section-2",
      title: "2. كيفية التواصل مع Bridge",
      blocks: [
        { type: "contact" },
        {
          type: "p",
          parts: [
            "اتفاق الإيجار موضّح في ",
            { href: "/terms-of-service", label: "شروط الخدمة" },
            ".",
          ],
        },
      ],
    },
    {
      id: "section-3",
      title: "3. كيف تُحفظ بيانات الحجز",
      blocks: [
        {
          type: "p",
          parts: [
            "تحفظ Bridge الحجز في قاعدة بياناتها عندما يُؤكد دفع البطاقة أو عندما يختار الضيف الدفع لاحقاً. يتضمن السجل الرحلة والسعر وطريقة الدفع وحالة الدفع. تُحفظ صور السيارات والإضافات في الكتالوج مع بنود الكتالوج تلك. تُحفظ وثيقة الضيف مع الحجز الذي تخصّه.",
          ],
        },
      ],
    },
    {
      id: "section-4",
      title: "4. ما الذي يجمعه الحجز",
      blocks: [
        { type: "p", parts: ["يجمع نموذج الحجز:"] },
        {
          type: "ul",
          items: [
            "الاسم الأول واسم العائلة",
            "عنوان البريد الإلكتروني ورقم الهاتف",
            "تاريخ الميلاد",
            "صورة جواز السفر أو وثيقة الهوية",
            "صورة رخصة القيادة",
            "مكان التسليم ووقته، ومكان الإعادة ووقته",
            "السيارة والباقة المختارتان",
            "الحماية والإضافات المختارة",
            "السعر وأي خصم للدفع الآن وطريقة الدفع وحالة الدفع",
          ],
        },
        {
          type: "p",
          parts: [
            "تستخدم Bridge تاريخ الميلاد لعرض عمر الضيف في الحجز. يُحفظ رقم الهاتف مع الحجز حتى تتمكن Bridge من التواصل مع الضيف بشأن التسليم.",
          ],
        },
      ],
    },
    {
      id: "section-5",
      title: "5. جواز السفر ووثيقة الهوية ورخصة القيادة",
      blocks: [
        {
          type: "p",
          parts: [
            "يُحفظ جواز السفر أو وثيقة الهوية ورخصة القيادة مع الحجز. يُفتحان من شاشة حجز المسؤول. لا يمكن فتح تلك الشاشة إلا لمسؤول سجّل الدخول.",
          ],
        },
      ],
    },
    {
      id: "section-6",
      title: "6. الدفع بالبطاقة",
      blocks: [
        {
          type: "p",
          parts: [
            "يتولى HyperPay الدفع بالبطاقة. تحفظ Bridge طريقة الدفع وحالة الدفع في الحجز. لا تحفظ Bridge رقم البطاقة.",
          ],
        },
        {
          type: "p",
          parts: [
            "يوضّح HyperPay تعامله مع بيانات الدفع في سياسة الخصوصية الخاصة به على ",
            hyperpay,
            ".",
          ],
        },
      ],
    },
    {
      id: "section-7",
      title: "7. رسالة الحجز",
      blocks: [
        {
          type: "p",
          parts: [
            "بعد إرسال الحجز، ترسل Bridge رسالة حجز إلى عنوان الضيف. تبيّن الرسالة نتيجة الدفع وتتضمن تفاصيل الإيجار اللازمة للتعرّف على الحجز. للدفع لاحقاً، وللدفع المؤكد بالبطاقة، وللدفع الذي لا يزال قيد المعالجة، وللدفع الذي لم يكتمل، لكل منها رسالته.",
          ],
        },
      ],
    },
    {
      id: "section-8",
      title: "8. رسائل العملاء",
      blocks: [
        {
          type: "p",
          parts: [
            "تطلب صفحة التواصل رسالة وعنوان بريد إلكتروني. تحفظ Bridge هذه الرسالة حتى يمكن قراءتها والرد عليها.",
          ],
        },
        {
          type: "p",
          parts: [
            "لا يمكن قراءة رسالة العميل أو تغييرها أو حذفها إلا لمسؤول سجّل الدخول. لا يستطيع الضيف فتح قائمة الرسائل. تبقى الرسالة إلى أن يحذفها المسؤول.",
          ],
        },
      ],
    },
    {
      id: "section-9",
      title: "9. مدة الاحتفاظ بالحجز",
      blocks: [
        {
          type: "p",
          parts: ["يبقى الحجز في سجل الحجوزات إلى أن تحذفه Bridge."],
        },
      ],
    },
    {
      id: "section-10",
      title: "10. الاستفسار عن بياناتك",
      blocks: [
        {
          type: "p",
          parts: [
            "يمكن للضيف أن يسأل عما تحفظه Bridge عن حجز، أو أن يطلب تصحيحه، بمراسلة ",
            email,
            ". أدرج الاسم والبريد الإلكتروني المستخدمين في الحجز حتى تتمكن Bridge من إيجاد السجل.",
          ],
        },
      ],
    },
    {
      id: "section-11",
      title: "11. التغييرات على هذه السياسة",
      blocks: [
        {
          type: "p",
          parts: [
            "يجوز لـ Bridge تحديث هذه السياسة. يُنشر النص الجديد في هذه الصفحة، ويبيّن سطر آخر تحديث وقت التغيير.",
          ],
        },
      ],
    },
  ],
};
