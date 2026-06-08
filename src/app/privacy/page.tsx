export default function PrivacyPage() {
  return (
    <main className="info-page">
      <h1>Privacy Policy</h1>
      <p>
        SLA Breach Evidence Pack is a read-only reporting app for Zoho Desk. It reads tickets, accounts, SLA
        settings, and business-hour calendars to generate per-account SLA breach evidence packs.
      </p>
      <p>
        The app does not read ticket comments or customer message bodies. It does not request write access and
        does not create, update, delete, or modify Zoho Desk data. Stored history is limited to report
        configuration, cursor state, and generated report metadata.
      </p>
      <p>
        Support contact: <a href="mailto:support@konverter-pro.de">support@konverter-pro.de</a>
      </p>
    </main>
  );
}
