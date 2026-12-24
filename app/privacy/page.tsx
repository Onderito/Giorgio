import type { Metadata } from "next";
import { HOST, OWNER } from "../legal/config";
import LegalPage, { Field, Section } from "../legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy | MadebyGio",
  description: "What the MadebyGio website stores, and your rights over your data.",
};

// Ce texte décrit le site tel qu'il est. À revoir si on ajoute des statistiques,
// un formulaire ou un service extérieur (vidéo, carte, etc.).
export default function Privacy() {
  return (
    <LegalPage title="Privacy">
      <Section title="In short">
        <p>
          This website has no advertising, no audience measurement and no contact form, and it does
          not set cookies.
        </p>
      </Section>

      <Section title="Who is responsible">
        <p>
          <Field value={OWNER.name} label="full name" />,{" "}
          <Field value={OWNER.address} label="business address" />
          <br />
          <Field value={OWNER.email} label="email" />
        </p>
      </Section>

      <Section title="On your device">
        <p>
          Your browser remembers whether you turned the sound on or off, so that your choice is kept
          for your next visit. This stays on your device and is not sent to us. You can delete it by
          clearing the website data in your browser.
        </p>
      </Section>

      <Section title="When you visit">
        <p>
          Like any website, our host, {HOST.name}, may process
          technical data such as your IP address to deliver the pages and keep them secure. This is
          based on our legitimate interest in running a safe website.
        </p>
      </Section>

      <Section title="When you contact us">
        <p>
          If you write or call, we use your contact details and your message to answer you and to
          prepare or carry out a booking. We do not sell them.
        </p>
        <p>
          The Instagram links open a service run by Meta, which handles your data under its own
          privacy policy.
        </p>
      </Section>

      <Section title="Your rights">
        <p>
          You can ask to access, correct, delete or receive a copy of your data, and to limit or
          object to its use, by writing to <Field value={OWNER.email} label="email" />.
        </p>
        <p>
          You can also file a complaint with the French data protection authority, the{" "}
          <a href="https://www.cnil.fr" target="_blank" rel="noreferrer" className="underline underline-offset-4">
            CNIL
          </a>
          .
        </p>
      </Section>
    </LegalPage>
  );
}
