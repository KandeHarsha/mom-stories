// src/lib/privacy-policy.ts
// Public copy of the privacy policy shown in the mobile app (constants/legalContent.ts there).
// Google Play requires the two to match, so change both together.
const LEGAL_LAST_UPDATED = "January 1, 2027";

const SUPPORT_CONTACT_NOTE = "via the Help & Support section in the app";

export const PRIVACY_POLICY = `Last updated: ${LEGAL_LAST_UPDATED}

This Privacy Policy explains how Mom Stories ("we," "us," or "our") collects, uses, shares, and protects information when you use the Mom Stories mobile application (the "App"). By using the App, you agree to the practices described here. If you do not agree, please do not use the App.

1. Information We Collect

Account information: When you register, we collect your name, email address, password, and your selected phase (preparing for pregnancy, pregnant, or post-delivery). We use this to create and secure your account and to personalize your experience.

Health and wellness information you provide: Depending on which features you use, we collect information you choose to enter, including:
• Your children's profiles (name, gender, date of birth) and growth measurements (weight, height);
• Vaccination records and status, including any photos you attach;
• Appointment details, such as date, doctor name, and free-text notes;
• Medications, dosage, frequency, and reminder times;
• Journal entries, including titles, text, categories, tags, photos, and voice recordings;
• Messages you send to the AI Support feature, any responses you choose to save, and any responses you report to us (with the reason you select).

Health data from your device (Apple Health on iOS, Health Connect on Android): If you grant permission, we read step count, flights/floors climbed, and active energy (calories) data from Apple Health or Android Health Connect so we can display and sync your activity in the App. We do not write data back to Apple Health or Health Connect, and we do not access other health data categories (such as heart rate or sleep) unless a future version of the App discloses otherwise.

Voice input: If you use voice dictation in Journal or AI Support, your device's built-in speech-recognition service converts your speech to text on-device or via your device operating system; we receive and store the resulting text, not a raw audio recording, for that purpose.

Support requests: If you contact support or submit a bug report, feature request, or general inquiry, we collect the content of your message and associate it with your account.

Device and usage information: We automatically collect certain technical information, such as device manufacturer and model, app version, and push-notification tokens, so we can deliver notifications and maintain compatibility.

Push notifications: If you enable notifications, we register a push token with your device's notification service (Apple Push Notification service or Firebase Cloud Messaging on Android) and keep a record of reminders scheduled on your device (such as medication reminders) so we can deliver them reliably.

2. How We Use Information
We use the information described above to:
• Provide, operate, and maintain the App's features (journaling, health tracking, growth charts, appointments, medications, AI Support);
• Sync your data across your sessions and devices;
• Send push notifications and reminders you have enabled;
• Respond to support requests;
• Monitor, diagnose, and fix technical problems;
• Improve and develop the App; and
• Comply with legal obligations.

3. Sharing of Information
We do not sell your personal information. We share information only as follows:

Service providers: We use third-party infrastructure and service providers to operate the App, including cloud hosting, database, and file storage providers (such as MongoDB and Google Firebase Cloud Storage) to store your account data, journal entries, photos, and voice recordings, and to deliver Android push notifications.

Error monitoring and diagnostics: We use Sentry, a third-party error-monitoring service, to help us detect and fix crashes and bugs. Sentry may receive technical and diagnostic information such as device information, IP address, in-app error logs, and, for a sample of sessions (including sessions where an error occurs), a screen-level replay of on-screen app activity to help us reproduce and fix issues. Sentry is configured not to be used for advertising, and screen replays are used solely for debugging purposes. Text you enter is masked by default in these replays where supported by the platform.

AI Support processing: AI Support is powered by Google Gemini, an AI service provided by Google. When you send a message, our backend sends that message and the earlier messages in the same conversation to Google to generate a response. If your question relates to your appointments or medications, our backend may also send Google the appointment records (such as dates, appointment type, doctor name, notes, tests, and links to attached documents) or medication records (such as names, dosages, and reminder times) you have saved in the App, so the response can take them into account. Please do not use AI Support if you do not want this information sent to Google. Your questions and the AI's responses are stored so you can view your conversation history and save individual responses.

Legal and safety: We may disclose information if required by law, or if we believe disclosure is necessary to protect the rights, property, or safety of our users or others.

Business transfers: If we are involved in a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction; we will notify you of any such change.

4. Data Storage and Security
Your account data, journal entries, health and growth records, appointments, medications, and AI Support conversations are stored on our backend servers and associated cloud infrastructure, not only on your device. We use industry-standard measures, such as encryption in transit (HTTPS), to help protect your information. However, no method of transmission or storage is 100% secure, and we cannot guarantee absolute security.

Please note that the "Private Journal" feature restricts visibility to your own account within the App; it is not end-to-end encrypted, meaning our service providers and authorized personnel could technically access stored content as needed to operate, maintain, or troubleshoot the App.

Your authentication session is stored securely on your device using your operating system's secure credential storage.

5. Your Choices and Rights
• Access and correction: You can view and update certain account information (name, phase) from Account Settings. Your email address cannot be changed for security reasons.
• Health data permissions: You can grant or revoke the App's access to Apple Health (iOS) or Health Connect (Android) at any time through your device's Settings app.
• Notifications: You can disable push notifications at any time through your device settings.
• Deletion: You can permanently delete your account and all associated data from Profile > Delete Account, or without the App at https://mom-stories.vercel.app/delete-account. We'll email you a confirmation link; once you confirm, this action cannot be undone. To request a copy of your data, or if you have trouble deleting your account, contact us ${SUPPORT_CONTACT_NOTE}, and we will respond within a reasonable time and in accordance with applicable law.
• Depending on where you live, you may have additional rights under laws such as the GDPR or CCPA/CPRA, including the right to access, correct, delete, or restrict processing of your personal information, and the right to lodge a complaint with a supervisory authority. To exercise these rights, contact us as described above.

6. Children's Privacy
Mom Stories is intended for use by adults. While the App lets you record information about your children (such as growth measurements and vaccination records) as part of tracking their care, the App is not directed at children, and we do not knowingly permit children to create their own accounts. If you believe a child has provided us with personal information directly, please contact us so we can address it.

7. Data Retention
We retain your information for as long as your account is active or as needed to provide the App's features. If you request deletion of your account, we will delete or anonymize your personal information, except where we are required to retain it for legal, security, or legitimate business purposes.

8. International Data Transfers
Our service providers may process and store information in countries other than your own. Where this occurs, we take steps intended to ensure appropriate safeguards are in place consistent with applicable law.

9. Changes to This Privacy Policy
We may update this Privacy Policy from time to time. If we make material changes, we will take reasonable steps to notify you, such as an in-app notice. Your continued use of the App after changes take effect constitutes acceptance of the updated policy.

10. Contact Us
If you have questions about this Privacy Policy or wish to exercise your privacy rights, please reach out ${SUPPORT_CONTACT_NOTE}.`;
