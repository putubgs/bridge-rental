import type { LegalCopy } from "@/components/legal/legal-document";

export const termsEnglish: LegalCopy = {
  title: "Bridge Rent-A-Car Terms of Service",
  updated: "Last Updated: December 2026",
  contentsTitle: "Table of Contents",
  contentsClassName: "",
  emailLabel: "Email:",
  contactTitle: "Contact",
  contents: [
    { id: "section-1", label: "The rental" },
    { id: "section-2", label: "Making a reservation" },
    { id: "section-3", label: "Who may drive" },
    { id: "section-4", label: "The car, bundles, and extras" },
    { id: "section-5", label: "Price" },
    { id: "section-6", label: "Payment" },
    { id: "section-7", label: "Delivery and return" },
    { id: "section-8", label: "The rented car" },
    { id: "section-9", label: "Changes to these terms" },
  ],
  sections: [
    {
      id: "section-1",
      title: "1. The rental",
      blocks: [
        {
          type: "p",
          parts: [
            "Bridge Rent-A-Car rents a car for the guest to drive. The website at bridgerentalcar.com is the place where that reservation is made. Prices are shown in Jordanian dinars (JOD).",
          ],
        },
        {
          type: "p",
          parts: [
            "These terms apply when a guest uses the website to reserve a car. There is no customer account. The guest completes the reservation form and chooses how to pay.",
          ],
        },
      ],
    },
    {
      id: "section-2",
      title: "2. Making a reservation",
      blocks: [
        {
          type: "p",
          parts: [
            "A reservation asks for a delivery place, a return place, and the dates of the rental. The guest then chooses a car, one bundle, and any protection or extras.",
          ],
        },
        {
          type: "p",
          parts: [
            "The reservation becomes a booking when Bridge saves it. A card payment becomes a booking after the bank confirms the charge. A pay-later reservation becomes a booking when the guest submits it.",
          ],
        },
        {
          type: "p",
          parts: [
            "Bridge sends a booking email to the address the guest entered. That email states whether the rental is confirmed, reserved for payment on delivery, or not completed.",
          ],
        },
      ],
    },
    {
      id: "section-3",
      title: "3. Who may drive",
      blocks: [
        {
          type: "p",
          parts: [
            "The guest provides a date of birth, a passport or identity document, and a driving license. Bridge uses the date of birth to show the guest's age on the booking.",
          ],
        },
        {
          type: "p",
          parts: [
            "The person who drives the car must be allowed to drive that car. If the guest adds a young driver or an additional driver, that extra is part of the booking and is charged at the price shown for it.",
          ],
        },
      ],
    },
    {
      id: "section-4",
      title: "4. The car, bundles, and extras",
      blocks: [
        {
          type: "p",
          parts: [
            "The guest chooses one car from the catalog and one of these bundles:",
          ],
        },
        {
          type: "ul",
          items: [
            "GRAB AND DRIVE, which has no delivery fee.",
            "COMPLETE FEE RATE, which adds a delivery fee of 3 JOD.",
            "PACKED TO THE BRIM, which adds a delivery fee of 5 JOD.",
          ],
        },
        {
          type: "p",
          parts: [
            "Protection and extras are optional and are priced per day. They can include cover, an additional driver, GPS, wifi, and child seats. The items and prices shown on the reservation are the ones that apply to that booking.",
          ],
        },
      ],
    },
    {
      id: "section-5",
      title: "5. Price",
      blocks: [
        {
          type: "p",
          parts: [
            "The total is the car bundle, the protection, the extras, and any delivery fee for the chosen bundle. VAT is included in the prices shown on the website.",
          ],
        },
        { type: "h3", text: "5.1 Pay now" },
        {
          type: "p",
          parts: [
            "Paying now applies a discount of 5 percent. The guest pays 95 percent of the total by debit or credit card.",
          ],
        },
        { type: "h3", text: "5.2 Pay later" },
        {
          type: "p",
          parts: [
            "Paying later keeps the full total. The guest pays that amount when the car is delivered.",
          ],
        },
      ],
    },
    {
      id: "section-6",
      title: "6. Payment",
      blocks: [
        { type: "h3", text: "6.1 Card payment" },
        {
          type: "p",
          parts: [
            "A card payment is taken through HyperPay. When the bank confirms the charge, Bridge records the payment method as a credit or debit card and the payment status as succeeded.",
          ],
        },
        {
          type: "p",
          parts: [
            "If the bank is still processing the payment, the booking email asks the guest not to pay again. If the card payment is not completed, the rental is not confirmed.",
          ],
        },
        { type: "h3", text: "6.2 Pay later" },
        {
          type: "p",
          parts: [
            "A pay-later booking is recorded with the payment method pay later and the payment status pending.",
          ],
        },
        { type: "h3", text: "6.3 Status" },
        {
          type: "p",
          parts: [
            "Bridge can set a booking's payment status to pending, succeeded, or cancelled. A cancelled status is a decision recorded by Bridge. It does not, by itself, describe a refund unless Bridge confirms one.",
          ],
        },
      ],
    },
    {
      id: "section-7",
      title: "7. Delivery and return",
      blocks: [
        {
          type: "p",
          parts: [
            "The car is delivered to the place and time the guest chose, and it is returned to the place and time the guest chose. Those places and times are part of the booking.",
          ],
        },
        {
          type: "p",
          parts: [
            "The guest should be present with the passport or identity document and the driving license that were uploaded with the reservation.",
          ],
        },
      ],
    },
    {
      id: "section-8",
      title: "8. The rented car",
      blocks: [
        {
          type: "p",
          parts: [
            "The guest is responsible for the car from delivery until return. That includes damage to the car, traffic fines, and charges that arise while the guest has the car, except where the protection selected on the booking applies.",
          ],
        },
        {
          type: "p",
          parts: [
            "The protection and extras on the booking are the ones Bridge recorded. They do not expand beyond the names and prices shown for that reservation.",
          ],
        },
      ],
    },
    {
      id: "section-9",
      title: "9. Changes to these terms",
      blocks: [
        {
          type: "p",
          parts: [
            "Bridge may update these terms. The new text is published on this page, and the Last Updated line shows when it changed. A booking already saved keeps the terms that applied when that booking was made, unless a change is required by law.",
          ],
        },
      ],
    },
  ],
};

export const termsArabic: LegalCopy = {
  title: "شروط خدمة Bridge Rent-A-Car",
  updated: "آخر تحديث: ديسمبر 2026",
  contentsTitle: "المحتويات",
  contentsClassName: "",
  emailLabel: "البريد الإلكتروني:",
  contactTitle: "التواصل",
  contents: [
    { id: "section-1", label: "الإيجار" },
    { id: "section-2", label: "إجراء الحجز" },
    { id: "section-3", label: "من يجوز له القيادة" },
    { id: "section-4", label: "السيارة والباقات والإضافات" },
    { id: "section-5", label: "السعر" },
    { id: "section-6", label: "الدفع" },
    { id: "section-7", label: "التسليم والإعادة" },
    { id: "section-8", label: "السيارة المؤجرة" },
    { id: "section-9", label: "التغييرات على هذه الشروط" },
  ],
  sections: [
    {
      id: "section-1",
      title: "1. الإيجار",
      blocks: [
        {
          type: "p",
          parts: [
            "تؤجّر Bridge Rent-A-Car سيارة ليقودها الضيف بنفسه. الموقع bridgerentalcar.com هو المكان الذي يُجرى فيه هذا الحجز. تُعرض الأسعار بالدينار الأردني (JOD).",
          ],
        },
        {
          type: "p",
          parts: [
            "تسري هذه الشروط عندما يستخدم الضيف الموقع لحجز سيارة. لا يوجد حساب للعميل. يُكمل الضيف نموذج الحجز ويختار طريقة الدفع.",
          ],
        },
      ],
    },
    {
      id: "section-2",
      title: "2. إجراء الحجز",
      blocks: [
        {
          type: "p",
          parts: [
            "يطلب الحجز مكان التسليم ومكان الإعادة وتواريخ الإيجار. ثم يختار الضيف سيارة واحدة وباقة واحدة وأي حماية أو إضافات.",
          ],
        },
        {
          type: "p",
          parts: [
            "يصبح طلب الحجز حجزاً مسجّلاً عندما تحفظه Bridge. يصبح الدفع بالبطاقة حجزاً مسجّلاً بعد أن يؤكد البنك خصم المبلغ. يصبح طلب الدفع لاحقاً حجزاً مسجّلاً عندما يرسله الضيف.",
          ],
        },
        {
          type: "p",
          parts: [
            "ترسل Bridge رسالة حجز إلى العنوان الذي أدخله الضيف. تبيّن الرسالة ما إذا كان الإيجار مؤكداً، أو محجوزاً للدفع عند التسليم، أو غير مكتمل.",
          ],
        },
      ],
    },
    {
      id: "section-3",
      title: "3. من يجوز له القيادة",
      blocks: [
        {
          type: "p",
          parts: [
            "يقدّم الضيف تاريخ الميلاد وجواز السفر أو وثيقة الهوية ورخصة القيادة. تستخدم Bridge تاريخ الميلاد لعرض عمر الضيف في الحجز.",
          ],
        },
        {
          type: "p",
          parts: [
            "يجب أن يكون من يقود السيارة مخوّلاً بقيادة تلك السيارة. إذا أضاف الضيف سائقاً صغير السن أو سائقاً إضافياً، فهذه الإضافة جزء من الحجز وتُحتسب بالسعر المعروض لها.",
          ],
        },
      ],
    },
    {
      id: "section-4",
      title: "4. السيارة والباقات والإضافات",
      blocks: [
        {
          type: "p",
          parts: ["يختار الضيف سيارة واحدة من الكتالوج وإحدى هذه الباقات:"],
        },
        {
          type: "ul",
          items: [
            "إمساك وقيادة، من دون رسوم توصيل.",
            "معدل الرسوم الكامل، وتُضاف إليه رسوم توصيل قدرها 3 دينار أردني.",
            "معبأة بالكامل، وتُضاف إليها رسوم توصيل قدرها 5 دينار أردني.",
          ],
        },
        {
          type: "p",
          parts: [
            "الحماية والإضافات اختيارية وتُسعّر لليوم الواحد. ويمكن أن تشمل التغطية وسائقاً إضافياً وGPS وواي فاي ومقاعد الأطفال. البنود والأسعار المعروضة في الحجز هي التي تسري على ذلك الحجز.",
          ],
        },
      ],
    },
    {
      id: "section-5",
      title: "5. السعر",
      blocks: [
        {
          type: "p",
          parts: [
            "الإجمالي هو باقة السيارة والحماية والإضافات وأي رسوم توصيل للباقة المختارة. ضريبة القيمة المضافة مشمولة في الأسعار المعروضة على الموقع.",
          ],
        },
        { type: "h3", text: "5.1 ادفع الآن" },
        {
          type: "p",
          parts: [
            "الدفع الآن يطبّق خصماً بنسبة 5 بالمئة. يدفع الضيف 95 بالمئة من الإجمالي ببطاقة الخصم أو الائتمان.",
          ],
        },
        { type: "h3", text: "5.2 ادفع لاحقاً" },
        {
          type: "p",
          parts: [
            "الدفع لاحقاً يُبقي الإجمالي كاملاً. يدفع الضيف هذا المبلغ عند تسليم السيارة.",
          ],
        },
      ],
    },
    {
      id: "section-6",
      title: "6. الدفع",
      blocks: [
        { type: "h3", text: "6.1 الدفع بالبطاقة" },
        {
          type: "p",
          parts: [
            "يُحصَّل الدفع بالبطاقة عبر HyperPay. عندما يؤكد البنك الخصم، تسجّل Bridge طريقة الدفع على أنها بطاقة ائتمان أو خصم، وحالة الدفع على أنها ناجحة.",
          ],
        },
        {
          type: "p",
          parts: [
            "إذا كان البنك لا يزال يعالج الدفع، تطلب رسالة الحجز من الضيف ألا يدفع مرة أخرى. إذا لم يكتمل الدفع بالبطاقة، لا يُؤكد الإيجار.",
          ],
        },
        { type: "h3", text: "6.2 ادفع لاحقاً" },
        {
          type: "p",
          parts: [
            "يُسجَّل حجز الدفع لاحقاً بطريقة الدفع «ادفع لاحقاً» وبحالة دفع قيد الانتظار.",
          ],
        },
        { type: "h3", text: "6.3 الحالة" },
        {
          type: "p",
          parts: [
            "يمكن لـ Bridge ضبط حالة دفع الحجز إلى قيد الانتظار أو ناجحة أو ملغاة. حالة الإلغاء قرار تسجّله Bridge. وهي لا تصف، بحد ذاتها، استرداداً للمبلغ إلا إذا أكدت Bridge ذلك.",
          ],
        },
      ],
    },
    {
      id: "section-7",
      title: "7. التسليم والإعادة",
      blocks: [
        {
          type: "p",
          parts: [
            "تُسلَّم السيارة في المكان والوقت اللذين اختارهما الضيف، وتُعاد في المكان والوقت اللذين اختارهما الضيف. هذه الأماكن والأوقات جزء من الحجز.",
          ],
        },
        {
          type: "p",
          parts: [
            "ينبغي أن يكون الضيف حاضراً ومعه جواز السفر أو وثيقة الهوية ورخصة القيادة اللذان رُفعا مع الحجز.",
          ],
        },
      ],
    },
    {
      id: "section-8",
      title: "8. السيارة المؤجرة",
      blocks: [
        {
          type: "p",
          parts: [
            "الضيف مسؤول عن السيارة من التسليم حتى الإعادة. ويشمل ذلك الضرر الذي يلحق بالسيارة ومخالفات المرور والرسوم التي تنشأ أثناء وجود السيارة مع الضيف، إلا حيث تسري الحماية المختارة في الحجز.",
          ],
        },
        {
          type: "p",
          parts: [
            "الحماية والإضافات المسجّلة في الحجز هي التي حفظتها Bridge. وهي لا تتسع إلى أبعد من الأسماء والأسعار المعروضة لذلك الحجز.",
          ],
        },
      ],
    },
    {
      id: "section-9",
      title: "9. التغييرات على هذه الشروط",
      blocks: [
        {
          type: "p",
          parts: [
            "يجوز لـ Bridge تحديث هذه الشروط. يُنشر النص الجديد في هذه الصفحة، ويبيّن سطر آخر تحديث وقت التغيير. يحتفظ الحجز المحفوظ بالشروط التي كانت سارية عند إجراء ذلك الحجز، ما لم يكن التغيير مطلوباً بموجب القانون.",
          ],
        },
      ],
    },
  ],
};
