import type { Metadata } from "next";
import { LegalLayout } from "@/components/LegalLayout";

export const metadata: Metadata = {
  title: "Terms of Service — FREELY",
  description:
    "The terms that govern your use of FREELY, including acceptable use and the limits of our liability for user-organized events.",
};

// NOTE FOR MAINTAINERS: A good-faith template reflecting how FREELY works. Not
// legal advice — have counsel review and complete the bracketed placeholders
// (legal entity, governing jurisdiction) before launch.
export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Service" lastUpdated="June 21, 2026">
      <p>
        These Terms of Service (&ldquo;Terms&rdquo;) are a binding agreement
        between you and [Your Company Legal Entity] (&ldquo;FREELY,&rdquo;
        &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) and govern your
        use of the FREELY mobile app and the website at getfreely.app (together,
        the &ldquo;Service&rdquo;). By accessing or using the Service, you agree to
        these Terms. If you do not agree, please do not use the Service.
      </p>

      <h2>1. Eligibility</h2>
      <p>
        You must be at least 13 years old (or the minimum age of digital consent
        in your country) to use the Service. By using FREELY, you represent that
        you meet this requirement and that you are able to form a binding contract
        with us.
      </p>

      <h2>2. Your account</h2>
      <p>
        Some features require an account. You agree to provide accurate
        information, to keep your login credentials secure, and to be responsible
        for all activity that happens under your account. Notify us promptly if
        you believe your account has been compromised.
      </p>

      <h2>3. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Use the Service for any unlawful, harmful, or fraudulent purpose.</li>
        <li>
          Harass, abuse, impersonate, or violate the privacy of other users or
          guests, including misusing names or responses from a shared guest list.
        </li>
        <li>
          Upload or share content that is illegal, infringing, defamatory, or
          otherwise objectionable.
        </li>
        <li>
          Attempt to disrupt, overload, reverse-engineer, scrape, or gain
          unauthorized access to the Service or its underlying systems.
        </li>
        <li>
          Use the Service to send spam or to collect personal data without a
          lawful basis.
        </li>
      </ul>

      <h2>4. Your content</h2>
      <p>
        You retain ownership of the content you create in FREELY, including your
        availability, events, groups, and messages (&ldquo;Your Content&rdquo;).
        You grant us a limited, non-exclusive, worldwide, royalty-free license to
        host, store, reproduce, and display Your Content solely as needed to
        operate and provide the Service — for example, to show your shared
        availability to the groups you choose. This license ends when you delete
        Your Content or your account, except for content others have already saved
        or where we must retain it to comply with the law.
      </p>

      <h2>5. Events organized through FREELY</h2>
      <p>
        FREELY is a scheduling tool. Events, getaways, and plans are created and
        organized by users, not by us. We do not host, supervise, vet, or take
        part in any event you arrange through the Service, and we are not a party
        to any agreement between users or guests. You are solely responsible for
        the events you organize or attend, including the conduct of participants,
        any costs, and compliance with applicable laws. Any disputes arising from
        a user-organized event are between the people involved.
      </p>

      <h2>6. Third-party services</h2>
      <p>
        The Service may interoperate with third-party services (for example, a
        calendar you choose to connect, or your device&rsquo;s app store). Your use
        of those services is governed by their own terms and privacy policies, and
        we are not responsible for them.
      </p>

      <h2>7. Disclaimers</h2>
      <p>
        The Service is provided &ldquo;as is&rdquo; and &ldquo;as available,&rdquo;
        without warranties of any kind, whether express or implied, including
        warranties of merchantability, fitness for a particular purpose, and
        non-infringement. We do not warrant that the Service will be uninterrupted,
        error-free, or that availability information will always be accurate or
        complete.
      </p>

      <h2>8. Limitation of liability</h2>
      <p>
        To the fullest extent permitted by law, FREELY and its affiliates will not
        be liable for any indirect, incidental, special, consequential, or
        punitive damages, or for any loss of profits, data, goodwill, or other
        intangible losses, arising out of or relating to your use of the Service —
        including, without limitation, any event organized or attended through the
        Service. To the fullest extent permitted by law, our total liability for
        any claim relating to the Service will not exceed the greater of the amount
        you paid us, if any, in the twelve months before the claim, or USD 100.
      </p>

      <h2>9. Indemnification</h2>
      <p>
        You agree to indemnify and hold FREELY harmless from any claims, damages,
        liabilities, and expenses (including reasonable legal fees) arising out of
        your use of the Service, Your Content, your violation of these Terms, or
        your violation of the rights of any third party.
      </p>

      <h2>10. Changes to the Service and these Terms</h2>
      <p>
        We are actively building FREELY and may add, change, or remove features at
        any time. We may also update these Terms; if we make material changes, we
        will update the date above and take reasonable steps to notify you.
        Continued use of the Service after changes take effect means you accept the
        revised Terms.
      </p>

      <h2>11. Termination</h2>
      <p>
        You may stop using the Service and delete your account at any time. We may
        suspend or terminate your access if you violate these Terms or if we
        reasonably believe it is necessary to protect the Service or other users.
        Sections that by their nature should survive termination (such as content
        license grants already exercised, disclaimers, limitation of liability, and
        indemnification) will survive.
      </p>

      <h2>12. Governing law</h2>
      <p>
        These Terms are governed by the laws of [governing jurisdiction], without
        regard to its conflict-of-laws principles, and the courts of that
        jurisdiction will have exclusive jurisdiction over any disputes, except
        where applicable law gives you the right to bring a claim elsewhere.
      </p>

      <h2>13. Contact</h2>
      <p>
        Questions about these Terms? Email{" "}
        <a href="mailto:support@getfreely.app">support@getfreely.app</a>.
      </p>
    </LegalLayout>
  );
}
