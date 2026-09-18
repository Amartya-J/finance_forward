import Link from "next/link";
export default function Privacy() {
  return (
    <main className="privacy-page">
      <Link href="/">← Finance Forward</Link>
      <h1>Your trust moves us forward.</h1>
      <p>Finance Forward privacy policy · Draft for deployment review</p>
      <p className="draft">
        This is a product privacy draft, not a finalized legal notice. The
        operator must add its legal identity, privacy contact, retention
        periods, and effective date before public launch.
      </p>
      <h2>Our commitment</h2>
      <p>
        Finance Forward provides free financial education, workshops, and
        community resources. You control the personal information you choose to
        share. The platform does not ask for bank credentials or payment
        details.
      </p>
      <h2>Information used by the platform</h2>
      <p>
        Your account may include your name, email address, city, profile
        preferences, and role. Financial tools can store budgets, savings goals,
        debts, and reminders you enter. Learning progress, free workshop
        registrations, and community posts support the features you use. Push
        tokens and notification preferences are used for opted-in notifications.
      </p>
      <h2>How information is used</h2>
      <p>
        Information supports account access, personalized learning, workshop
        attendance, community moderation, and requested reminders. Authorized
        administrators manage content and community operations. Community posts
        may be visible to other signed-in members; avoid sharing sensitive
        financial or personal information in posts.
      </p>
      <h2>Service providers</h2>
      <p>
        The configured deployment uses Supabase for authentication and data
        storage, Expo for push notification delivery, and a hosting provider for
        the web application. These providers process information required to
        operate the corresponding services. The deployment operator must
        document its actual provider configuration and any analytics before
        launch.
      </p>
      <h2>Your choices</h2>
      <p>
        You can edit your profile, adjust notification preferences, and request
        account deletion from the mobile app. Deletion removes the account and
        associated records according to the backend implementation. The operator
        must publish any exceptions, backup retention periods, and a contact
        channel for access or correction requests before launch.
      </p>
      <h2>Demo workspace</h2>
      <p>
        The admin demo uses fictional sample records. Changes are stored in this
        browser’s local storage and do not reach Supabase. Do not put real
        personal information into the demo. Clear site data in your browser to
        remove saved demo records.
      </p>
      <h2>Contact and policy updates</h2>
      <p>
        Privacy contact: to be supplied by the Finance Forward operator before
        launch. Changes to this policy should include an effective date and a
        notice describing material changes.
      </p>
      <Link href="/">Return to workspace →</Link>
    </main>
  );
}
