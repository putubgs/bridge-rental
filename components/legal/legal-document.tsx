"use client";

import Footer from "@/components/shared/footer/footer";
import Navbar from "@/components/shared/navigation/navbar";
import useLanguageStore from "@/store/useLanguageStore";
import Link from "next/link";

export type Inline =
  | string
  | { href: string; label: string; external?: boolean };

export type Block =
  | { type: "p"; parts: Inline[] }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "contact" };

export type LegalCopy = {
  title: string;
  updated: string;
  contentsTitle: string;
  contentsClassName: string;
  contents: { id: string; label: string }[];
  sections: { id: string; title: string; blocks: Block[] }[];
  contactTitle: string;
  emailLabel: string;
};

function Title({ text }: { text: string }) {
  const brand = "Bridge Rent-A-Car";
  const index = text.indexOf(brand);
  if (index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <span dir="ltr" className="whitespace-nowrap">
        {brand}
      </span>
      {text.slice(index + brand.length)}
    </>
  );
}

function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const scroller = target.closest("[data-legal-scroll]");
  if (scroller instanceof HTMLElement) {
    const top =
      target.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop -
      16;
    scroller.scrollTo({ top, behavior: "smooth" });
    return;
  }
  target.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Parts({
  parts,
  onInternalLink,
}: {
  parts: Inline[];
  onInternalLink?: (href: string) => void;
}) {
  return (
    <>
      {parts.map((part, index) =>
        typeof part === "string" ? (
          <span key={index}>{part}</span>
        ) : part.external || !onInternalLink ? (
          part.external ? (
            <a
              key={index}
              href={part.href}
              className="text-blue-600 hover:underline"
            >
              {part.label}
            </a>
          ) : (
            <Link
              key={index}
              href={part.href}
              className="text-blue-600 hover:underline"
            >
              {part.label}
            </Link>
          )
        ) : (
          <button
            key={index}
            type="button"
            className="text-blue-600 hover:underline"
            onClick={() => onInternalLink(part.href)}
          >
            {part.label}
          </button>
        ),
      )}
    </>
  );
}

function ContactBox({
  title,
  emailLabel,
}: {
  title?: string;
  emailLabel: string;
}) {
  return (
    <div className="rounded-lg bg-gray-50 p-6">
      {title ? (
        <h3 className="mb-3 text-lg font-semibold text-black">{title}</h3>
      ) : null}
      <p className="mb-2 font-semibold text-black">Bridge Rent-A-Car</p>
      <p>
        {emailLabel}{" "}
        <a
          href="mailto:info@bridgerentalcar.com"
          className="text-blue-600 hover:underline"
        >
          info@bridgerentalcar.com
        </a>
      </p>
      <p className="mt-2">+962-7-7011-1100</p>
      <p>+962-7-9169-8125</p>
    </div>
  );
}

export function LegalArticle({
  copy,
  idPrefix = "",
  onInternalLink,
  titleClassName = "mb-8 text-4xl font-bold text-black",
}: {
  copy: LegalCopy;
  idPrefix?: string;
  onInternalLink?: (href: string) => void;
  titleClassName?: string;
}) {
  const sectionId = (id: string) => `${idPrefix}${id}`;

  return (
    <>
      <h1 className={titleClassName}>
        <Title text={copy.title} />
      </h1>

      <div className="space-y-6 text-gray-700">
        <section>
          <p className="mb-4 text-sm text-gray-500">{copy.updated}</p>
        </section>

        <section className="rounded-lg bg-gray-50 p-6">
          <h2 className="mb-4 text-xl font-semibold text-black">
            {copy.contentsTitle}
          </h2>
          <ol className={`list-decimal space-y-2 ps-6 ${copy.contentsClassName}`}>
            {copy.contents.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="text-blue-600 hover:underline"
                  onClick={() => scrollToSection(sectionId(item.id))}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ol>
        </section>

        {copy.sections.map((section) => (
          <section key={section.id} id={sectionId(section.id)}>
            <h2 className="mb-4 text-2xl font-semibold text-black">
              {section.title}
            </h2>
            {section.blocks.map((block, index) => {
              if (block.type === "h3") {
                return (
                  <h3
                    key={index}
                    className={`mb-3 text-xl font-semibold text-black ${
                      index === 0 ? "" : "mt-6"
                    }`}
                  >
                    {block.text}
                  </h3>
                );
              }
              if (block.type === "ul") {
                return (
                  <ul key={index} className="mb-4 list-disc space-y-2 ps-6">
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                );
              }
              if (block.type === "contact") {
                return (
                  <div key={index} className="mb-4">
                    <ContactBox emailLabel={copy.emailLabel} />
                  </div>
                );
              }
              return (
                <p key={index} className="mb-4 last:mb-0">
                  <Parts parts={block.parts} onInternalLink={onInternalLink} />
                </p>
              );
            })}
          </section>
        ))}

        <section className="mt-12">
          <ContactBox title={copy.contactTitle} emailLabel={copy.emailLabel} />
        </section>
      </div>
    </>
  );
}

export default function LegalDocument({
  english,
  arabic,
}: {
  english: LegalCopy;
  arabic: LegalCopy;
}) {
  const language = useLanguageStore((state) => state.language);
  const isArabic = language === "ar";
  const copy = isArabic ? arabic : english;

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white md:mb-20">
        <div
          className="mx-auto max-w-4xl px-6 py-12"
          dir={isArabic ? "rtl" : "ltr"}
          lang={isArabic ? "ar" : "en"}
        >
          <LegalArticle copy={copy} />
        </div>
      </div>
      <Footer />
    </>
  );
}
