import { SUPPORT_EMAIL, query, setLiveMessage } from "./utils.js";

export const CONTACT_TOPICS = Object.freeze({
  "player-support": "FunISP Player Support",
  "bug-report": "FunISP Game Bug Report",
  "business-inquiry": "FunISP Business Inquiry",
  "press-media": "FunISP Press and Media",
  "developer-submission": "FunISP Developer Submission",
  partnership: "FunISP Partnership Discussion",
  accessibility: "FunISP Accessibility Feedback",
  "website-problem": "FunISP Website Problem",
  general: "FunISP General Question",
});

export function buildMailto({
  topic,
  name = "",
  email = "",
  message = "",
  recipient = SUPPORT_EMAIL,
} = {}) {
  const subject = CONTACT_TOPICS[topic] || CONTACT_TOPICS.general;
  const identity = [
    String(name).trim() ? `Name: ${String(name).trim()}` : "",
    String(email).trim() ? `Reply email: ${String(email).trim()}` : "",
  ].filter(Boolean);
  const body = [
    "Hello FunISP,",
    "",
    ...identity,
    ...(identity.length ? [""] : []),
    "Message:",
    String(message).trim(),
    "",
    "— Composed on funisp.com; the website did not transmit or store this message.",
  ].join("\n");
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    body,
  )}`;
}

export function initContactPage() {
  const form = query("#contact-composer");
  if (!form) return;
  const topic = query("#contact-topic", form);
  const name = query("#contact-name", form);
  const email = query("#contact-email", form);
  const message = query("#contact-message", form);
  const preview = query("[data-mailto-preview]");
  const previewSubject = query("strong", preview);
  const status = query("[data-contact-status]", form);
  const count = query("[data-message-count]", form);

  const requestedTopic = new URLSearchParams(location.search).get("topic");
  if (requestedTopic && CONTACT_TOPICS[requestedTopic] && topic) {
    topic.value = requestedTopic;
  }

  function updatePreview() {
    const subject = CONTACT_TOPICS[topic?.value];
    if (previewSubject) {
      previewSubject.textContent =
        subject || "Select a channel to generate the email subject.";
    }
    if (count && message) {
      count.textContent = `${message.value.length} / ${message.maxLength}`;
    }
    if (form.dataset.attempted === "true") setLiveMessage(status, "");
  }

  topic?.addEventListener("change", updatePreview);
  message?.addEventListener("input", updatePreview);
  [name, email].forEach((field) =>
    field?.addEventListener("input", () => setLiveMessage(status, "")),
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.dataset.attempted = "true";
    if (!form.reportValidity()) {
      setLiveMessage(
        status,
        "Check the required channel and message fields before launching.",
        "error",
      );
      return;
    }
    const mailto = buildMailto({
      topic: topic.value,
      name: name.value,
      email: email.value,
      message: message.value,
    });
    setLiveMessage(
      status,
      "Opening your email application. Your message has not been sent yet.",
      "success",
    );
    window.location.href = mailto;
  });

  updatePreview();
}
