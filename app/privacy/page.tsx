import type { Metadata } from "next";
import { LegalLayout } from "@/components/LegalLayout";

export const metadata: Metadata = {
  title: "Privacy Policy — FREELY",
  description:
    "How FREELY collects, uses, and protects your information, including your GDPR rights and how anonymous web RSVPs are handled.",
};

// NOTE FOR MAINTAINERS: This is a thorough, good-faith template written for the
// FREELY product as it actually works. It is NOT a substitute for legal advice —
// have counsel review and complete the bracketed placeholders (legal entity,
// address, governing jurisdiction, supervisory authority) before launch.
export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" lastUpdated="June 21, 2026">
      <p>
        This Privacy Policy explains how FREELY (&ldquo;FREELY,&rdquo;
        &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) collects, uses,
        shares, and protects personal information when you use the FREELY mobile
        app and the website at getfreely.app (together, the &ldquo;Service&rdquo;).
        We have written it to be read, not just filed: FREELY is a social
        scheduling tool, and our guiding principle is to collect as little about
        you as possible while still helping your group find a time to meet.
      </p>
      <p>
        For the purposes of the EU and UK General Data Protection Regulation
        (&ldquo;GDPR&rdquo;), the data controller is [Your Company Legal Entity],
        [registered address]. If you have any questions, contact us at{" "}
        <a href="mailto:privacy@getfreely.app">privacy@getfreely.app</a>.
      </p>

      <h2>1. Our data-minimization commitment</h2>
      <p>
        We practice data minimization: we only collect personal data that is
        adequate, relevant, and limited to what is necessary to run the Service.
        We do not require a phone number, we do not build advertising profiles,
        and we do not sell personal information. Where a feature can work without
        identifying you, we design it that way — most notably the anonymous web
        RSVP flow described in Section 4.
      </p>

      <h2>2. Information from FREELY app users</h2>
      <p>
        When you create an account and use the app, we process:
      </p>
      <ul>
        <li>
          <strong>Account details</strong> — your name and email address, used to
          create and secure your account.
        </li>
        <li>
          <strong>Availability and scheduling data</strong> — the dates, events,
          groups, polls, and RSVPs you create so the app can find times that work
          for your group.
        </li>
        <li>
          <strong>Social graph</strong> — the friends and groups you connect with,
          so we can show shared availability to the people you choose.
        </li>
        <li>
          <strong>Device and technical data</strong> — limited information such as
          app version and a push-notification token (if you enable notifications),
          used to operate and secure the Service.
        </li>
      </ul>

      <h2>3. Legal bases for processing (GDPR Article 6)</h2>
      <p>
        Where the GDPR applies, we rely on the following legal bases:
      </p>
      <ul>
        <li>
          <strong>Performance of a contract</strong> — to provide the core
          scheduling features you ask us for when you use the Service.
        </li>
        <li>
          <strong>Consent</strong> — for optional features such as push
          notifications or any calendar integration you choose to connect. You may
          withdraw consent at any time without affecting prior processing.
        </li>
        <li>
          <strong>Legitimate interests</strong> — to keep the Service secure,
          prevent abuse, and improve how FREELY works, balanced against your
          rights and freedoms.
        </li>
      </ul>

      <h2>4. Anonymous web RSVPs (non-app guests)</h2>
      <p>
        FREELY lets a host share a link so friends without the app can respond to
        an invite. This flow is intentionally lightweight and is handled
        differently from app-user data:
      </p>
      <ul>
        <li>
          <strong>No account is created.</strong> A guest is not asked to sign up,
          and we do not ask for an email address or password.
        </li>
        <li>
          <strong>The host curates the guest list.</strong> When a guest responds,
          they select a display name the host already added, and submit a
          traffic-light availability (free, partial, or busy) and an optional short
          note. We store only those values and a basic technical record (such as
          the browser user-agent) for security.
        </li>
        <li>
          <strong>It is tied to a link, not a person.</strong> A web RSVP is
          associated with the shared invite, not with a persistent profile. We do
          not use it to build a marketing profile, and we do not cross-reference it
          against app accounts.
        </li>
      </ul>
      <p>
        If you submitted a web RSVP and want it removed, contact the host who
        shared the link, or email us at{" "}
        <a href="mailto:privacy@getfreely.app">privacy@getfreely.app</a> with
        enough detail to locate the response.
      </p>

      <h2>5. How we share information</h2>
      <p>
        Availability you share with a group is visible to the members of that
        group — that is the point of the Service. Beyond that, we share personal
        data only with:
      </p>
      <ul>
        <li>
          <strong>Service providers (processors)</strong> who host our database and
          infrastructure and act on our instructions under a data-processing
          agreement. Our backend and authentication are provided by Supabase.
        </li>
        <li>
          <strong>Authorities</strong>, where we are legally required to disclose
          information, or to protect the rights, safety, and security of our users
          and the Service.
        </li>
      </ul>
      <p>We do not sell or rent your personal information to anyone.</p>

      <h2>6. International data transfers</h2>
      <p>
        Your information may be processed in countries outside your own, including
        outside the European Economic Area. Where we transfer personal data
        internationally, we rely on appropriate safeguards such as the European
        Commission&rsquo;s Standard Contractual Clauses, so your data continues to
        receive an equivalent level of protection.
      </p>

      <h2>7. Data retention</h2>
      <p>
        We keep personal data only for as long as necessary for the purposes set
        out in this policy. App-account data is retained while your account is
        active; if you delete your account, we delete or anonymize the associated
        data within a reasonable period, except where we must retain it to comply
        with legal obligations or resolve disputes. Anonymous web RSVPs are
        retained for the lifetime of the related invite and removed when the invite
        is deleted.
      </p>

      <h2>8. Your rights under the GDPR</h2>
      <p>
        If you are in the EEA or the UK, you have the following rights regarding
        your personal data:
      </p>
      <ul>
        <li>
          <strong>Access</strong> — to obtain a copy of the personal data we hold
          about you.
        </li>
        <li>
          <strong>Rectification</strong> — to have inaccurate or incomplete data
          corrected.
        </li>
        <li>
          <strong>Erasure (&ldquo;right to be forgotten&rdquo;)</strong> — to have
          your personal data deleted. You can delete your account from within the
          app, or request deletion by emailing us.
        </li>
        <li>
          <strong>Restriction</strong> — to limit how we process your data in
          certain circumstances.
        </li>
        <li>
          <strong>Data portability</strong> — to receive your data in a structured,
          commonly used, machine-readable format.
        </li>
        <li>
          <strong>Objection</strong> — to object to processing based on our
          legitimate interests.
        </li>
        <li>
          <strong>Withdraw consent</strong> — at any time, where we rely on consent.
        </li>
      </ul>
      <p>
        To exercise any of these rights, email{" "}
        <a href="mailto:privacy@getfreely.app">privacy@getfreely.app</a>. You also
        have the right to lodge a complaint with your local data protection
        supervisory authority.
      </p>

      <h2>9. Security</h2>
      <p>
        We protect your data with row-level security on our database, encryption
        in transit, and access controls that limit who can see what. No system is
        perfectly secure, but we work to safeguard your information and to respond
        promptly if something goes wrong.
      </p>

      <h2>10. Children</h2>
      <p>
        FREELY is not directed to children under 13 (or the minimum age required in
        your country), and we do not knowingly collect personal data from them. If
        you believe a child has provided us with personal data, contact us and we
        will delete it.
      </p>

      <h2>11. Changes to this policy</h2>
      <p>
        We may update this Privacy Policy as the Service evolves. If we make
        material changes, we will update the date above and, where appropriate,
        notify you in the app.
      </p>

      <h2>12. Contact</h2>
      <p>
        Questions, requests, or concerns? Email{" "}
        <a href="mailto:privacy@getfreely.app">privacy@getfreely.app</a> and we
        will get back to you.
      </p>
    </LegalLayout>
  );
}
