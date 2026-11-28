import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { LegalPage } from "@/components/site/Legal";

export const metadata: Metadata = { title: "Terms and conditions" };

export default function Terms() {
  return (
    <LegalPage title="Terms and conditions" updated={site.legalUpdated}>
      <section>
        <h2>1. Acceptance</h2>
        <p>
          These terms apply to your use of {site.name}, operated by {site.operatorName}. By creating an account or using the site you agree to them. If you do not agree, do not use the service.
        </p>
      </section>

      <section>
        <h2>2. Your account</h2>
        <p>You need to be at least 16 to create an account. Give a real email address, keep your password private and tell us if you think someone else has used your account. You are responsible for activity under your account. This version has no email verification and no password reset, so keep your password safe.</p>
      </section>

      <section>
        <h2>3. Acceptable use</h2>
        <ul>
          <li>Do not try to access another user&apos;s data or bypass security or rate limits.</li>
          <li>Do not overload, scan, scrape or disrupt the service.</li>
          <li>Do not upload content that is unlawful or that you have no right to use.</li>
          <li>Do not use the service to build or train a competing product from its output.</li>
        </ul>
      </section>

      <section>
        <h2>4. Your content</h2>
        <p>
          You own what you add: evidence, projects, resume text and notes. You give us a limited license to store, process and display that content only to run the service for you. The license ends when you delete the content or your account.
        </p>
      </section>

      <section>
        <h2>5. Estimates, not advice</h2>
        <p>
          Skill levels, scores, gaps, job fit and next actions are estimates computed by fixed formulas from what you enter. They are for information only. They are not a guarantee of any result, not a hiring assessment, and not professional career, legal or financial advice.
        </p>
      </section>

      <section>
        <h2>6. Sample data is fictional</h2>
        <p>The demo profile (Alex Carter), its records, and every sample job and company name are invented. Sample jobs are not live listings and cannot be applied to.</p>
      </section>

      <section>
        <h2>7. No warranty and limitation of liability</h2>
        <p>
          The service is provided as is and as available, without warranties of any kind, to the extent the law allows. To the extent the law allows, we are not liable for indirect or consequential loss, or for decisions you make based on the estimates. Nothing in these terms limits liability that cannot be limited by law.
        </p>
      </section>

      <section>
        <h2>8. Ending your use</h2>
        <p>
          You can delete your account at any time in <Link href="/app/settings" className="link">Settings</Link>, which removes your data. We may suspend or close accounts that break these terms, and we will tell you why where we can.
        </p>
      </section>

      <section>
        <h2>9. Changes</h2>
        <p>We may update these terms. We will change the date at the top and, for material changes, show a notice in the app before they apply. Continuing to use the service after that means you accept the new terms.</p>
      </section>

      <section>
        <h2>10. Governing law</h2>
        <p>{site.governingLaw ? `These terms are governed by ${site.governingLaw}.` : "The governing law and jurisdiction have not yet been set by the operator. Until they are, contact us with any dispute and we will try to resolve it directly."}</p>
      </section>

      <section>
        <h2>11. Contact</h2>
        <p>
          {site.operatorName}, {site.contactConfigured ? <a href={`mailto:${site.contactEmail}`} className="link">{site.contactEmail}</a> : site.contactEmail}.
        </p>
      </section>
    </LegalPage>
  );
}
