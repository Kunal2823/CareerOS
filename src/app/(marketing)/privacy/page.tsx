import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { LegalPage } from "@/components/site/Legal";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" updated={site.legalUpdated}>
      <section>
        <p>
          This policy explains what {site.name} collects, why, where it is kept and what you can do about it. {site.name} is operated by {site.operatorName} (&quot;we&quot;). It is written to match what the software actually does.
        </p>
      </section>

      <section>
        <h2>The demo collects nothing</h2>
        <p>The demo at /demo and the panel on the home page run entirely in your browser on a fictional sample profile. Nothing you do there is sent to us or stored, and it is discarded when you close or reload the tab.</p>
      </section>

      <section>
        <h2>What we collect when you create an account</h2>
        <ul>
          <li>Your email address and a one-way hash of your password (bcrypt). We never store the password itself.</li>
          <li>Profile fields you enter: display name, headline, education, target role and weekly hours.</li>
          <li>Evidence records you add (skill, type, strength, date, title), including earlier versions and removal markers, because evidence history is append-only.</li>
          <li>Projects, pasted resume text and its saved versions, saved sample jobs and your application notes, stages and reminder dates.</li>
          <li>Score snapshots: a date, a score and the engine version, saved when you complete an action.</li>
          <li>Rate limit counters keyed to your email or account, used to slow down repeated sign-in attempts and requests.</li>
        </ul>
        <p>We do not ask for, and the scoring never uses, your name, location, school, age, gender or any other personal attribute.</p>
      </section>

      <section>
        <h2>Why</h2>
        <p>Only to provide the service: to sign you in, compute your skill levels, gaps and next action, and show them back to you. We do not use your data for advertising, profiling for third parties, or training any model.</p>
      </section>

      <section>
        <h2>Where it is stored</h2>
        <p>
          The application runs on Vercel and the data is stored in a PostgreSQL database hosted by Neon or Supabase, as set up by the operator in the deployment guide. These providers process data on our behalf to host the service. Data may be stored in the region chosen for that database.
        </p>
      </section>

      <section>
        <h2>No analytics, ads or trackers</h2>
        <p>There are no analytics tools, advertising scripts, social widgets or any other third-party scripts on this site. Fonts are served from this site.</p>
      </section>

      <section>
        <h2>Cookies</h2>
        <p>
          Browsing the site and using the demo sets no cookies. Signing in sets the session cookie, which keeps you signed in for up to 30 days. At the same moment, the sign-in library (Auth.js) sets two helper cookies that end when you close the browser: one holds an anti-forgery token, the other the page to return to. All three are strictly necessary, httpOnly, and sent only to this site. Because there are no tracking or optional cookies, there is no cookie banner.
        </p>
      </section>

      <section>
        <h2>We never sell your data</h2>
        <p>We do not sell, rent or share your data with anyone except the hosting providers above, or where the law requires it.</p>
      </section>

      <section>
        <h2>How long we keep it</h2>
        <p>We keep your data while your account exists. When you delete your account, all of your rows are removed from the database immediately. Hosting provider backups may keep a copy for a limited period until they expire under that provider&apos;s backup schedule.</p>
      </section>

      <section>
        <h2>Your rights: export and deletion</h2>
        <p>
          In <Link href="/app/settings" className="link">Settings</Link>, &quot;Export my data&quot; downloads everything your account owns as a JSON file, and &quot;Delete my account&quot; removes your account and all of its data, then signs you out. You can also ask us to correct or delete data using the contact details below.
        </p>
      </section>

      <section>
        <h2>Security</h2>
        <p>Passwords are hashed with bcrypt. Connections use HTTPS. Sessions are signed. Every request for your data is checked against your account, so one user cannot read or change another user&apos;s records. Sign-in and changes are rate limited. Pasted resume text is treated as plain text and never run as code. No system is perfectly secure, and we will tell affected users if we learn of a breach that affects their data.</p>
      </section>

      <section>
        <h2>Scores are estimates</h2>
        <p>Skill levels, gaps, scores and next actions are computed estimates from the records you provide. They are not assessments of you as a person and are not hiring decisions. Nobody else sees them unless you show them.</p>
      </section>

      <section>
        <h2>Children</h2>
        <p>{site.name} is not intended for children under 16, and we do not knowingly collect their data. If you believe a child has created an account, contact us and we will delete it.</p>
      </section>

      <section>
        <h2>Changes to this policy</h2>
        <p>If we change this policy, we will update the date at the top of this page. For a material change that affects how your data is used, we will also show a notice in the app before it takes effect.</p>
      </section>

      <section id="contact">
        <h2>Contact</h2>
        <p>
          {site.operatorName}, {site.contactConfigured ? <a href={`mailto:${site.contactEmail}`} className="link">{site.contactEmail}</a> : site.contactEmail}.
        </p>
      </section>
    </LegalPage>
  );
}
