import { wixApiRequest } from "./wix-client";

// "My Form" in the store's Wix dashboard (Forms & Submissions). Messages land there.
const FORM_ID = "4b83ae03-6df0-40f2-ae66-4b72802ad6a4";

// "Subscribe Form" in the same place. Each sign-up also becomes a contact in Wix, marked as subscribed.
const SUBSCRIBE_FORM_ID = "bd092d95-4da9-4e98-b59f-0a7c63ebb435";

/** Sign an email address up for the newsletter. Only call it when the shopper has asked for that. */
export async function subscribe(email) {
  const res = await wixApiRequest("/form-submission-service/v4/submissions", {
    body: { submission: { formId: SUBSCRIBE_FORM_ID, submissions: { email_a37d: email, form_field_6152: true } } },
  });
  if (!res?.submission?.id) throw new Error("No submission id came back");
}

export async function sendSupportMessage({ name, email, orderNumber, subject, message }) {
  const res = await wixApiRequest("/form-submission-service/v4/submissions", {
    body: {
      submission: {
        formId: FORM_ID,
        submissions: {
          name,
          email_a066: email,
          subject: `Point Nemo support: ${subject}`,
          message: orderNumber ? `Order ${orderNumber}\n\n${message}` : message,
        },
      },
    },
  });
  // The client answers undefined on a 402, so only a real submission id counts as sent.
  if (!res?.submission?.id) throw new Error("No submission id came back");
}
