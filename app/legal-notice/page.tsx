import type { Metadata } from "next";
import { HOST, OWNER } from "../legal/config";
import LegalPage, { Field, Section } from "../legal/LegalPage";

export const metadata: Metadata = {
  title: "Legal notice | MadebyGio",
  description: "Publisher, host and copyright information for the MadebyGio website.",
};

export default function LegalNotice() {
  return (
    <LegalPage title="Legal notice">
      <Section title="Publisher">
        <p>
          <Field value={OWNER.name} label="full name" />
          <br />
          <Field value={OWNER.status} label="business status" />
          <br />
          SIRET: <Field value={OWNER.siret} label="SIRET number" />
          <br />
          VAT: <Field value={OWNER.vat} label="VAT number or exemption" />
        </p>
        <p>
          <Field value={OWNER.address} label="business address" />
          <br />
          <Field value={OWNER.email} label="email" />
          <br />
          {OWNER.phone}
        </p>
        <p>
          Publication director: <Field value={OWNER.name} label="full name" />
        </p>
      </Section>

      <Section title="Host">
        <p>
          {HOST.name}
          <br />
          {HOST.address}
          <br />
          <a href={HOST.website} target="_blank" rel="noreferrer" className="underline underline-offset-4">
            {HOST.website.replace("https://", "")}
          </a>
        </p>
      </Section>

      <Section title="Copyright">
        <p>
          The photographs, videos, texts and design of this website are protected by copyright. They
          may not be copied, published or modified without written permission.
        </p>
      </Section>

      <Section title="People in the photos">
        <p>
          If you appear in a photo on this website and would like it to be removed, please write to{" "}
          <Field value={OWNER.email} label="email" />.
        </p>
      </Section>
    </LegalPage>
  );
}
