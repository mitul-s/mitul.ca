import LinkPrimitive from "@/components/link-primitive";
import Section from "@/components/section";
import { contactNote, contacts } from "@/content";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr/ArrowLeft";
import Link from "next/link";
import type { Metadata } from "next/types";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Mitul Shah by email, X, Instagram, or GitHub.",
  alternates: {
    canonical: "https://mitul.ca/contact",
  },
};

const Contact = () => {
  return (
    <div className="min-h-dvh justify-between md:flex animate-in fade-in duration-500">
      <div className="md:max-w-[450px] flex flex-col md:gap-y-0 gap-y-6 p-6">
        <Link
          href="/"
          className="flex gap-x-1 bg-accent text-gray-1 w-fit rounded-sm pl-0.5 pr-1 py-0.5 leading-none items-center hover:bg-accent/50 transition duration-100 mx-1 md:mx-4"
          aria-label="Back"
        >
          <ArrowLeft size={16} className="shrink-0" />
          <span className="text-sm font-medium">Home</span>
        </Link>
        <Section heading="Contact">
          <p className="mb-4">{contactNote}</p>
          <ul className="flex flex-col gap-y-1.5">
            {contacts.map((contact) => (
              <li
                key={contact.label}
                className="grid grid-cols-[90px_auto] items-center"
              >
                <span className="text-gray-11">{contact.label}</span>
                <LinkPrimitive
                  href={contact.href}
                  external={!contact.href.startsWith("mailto:")}
                >
                  {contact.handle}
                </LinkPrimitive>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
};

export default Contact;
