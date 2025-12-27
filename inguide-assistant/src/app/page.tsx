"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  ClipboardCheck,
  ClipboardCopy,
  CreditCard,
  FileSpreadsheet,
  Inbox,
  MessageSquareMore,
  PhoneCall,
  ShieldCheck,
  Users2,
} from "lucide-react";

type EmailTemplate = {
  id: string;
  category: string;
  subject: string;
  responseTime: string;
  description: string;
  tone: string;
  preview: string;
  body: string;
  checklist: string[];
};

type CallScript = {
  id: string;
  scenario: string;
  objective: string;
  greeting: string;
  verification: string[];
  flow: { title: string; detail: string }[];
  reassurance: string;
  closing: string;
};

type PaymentOption = {
  method: string;
  summary: string;
  steps: string[];
  note: string;
};

type EscalationTemplate = {
  id: string;
  label: string;
  trigger: string;
  body: string;
  checklist: string[];
};

type LogEntry = {
  id: string;
  timestamp: string;
  channel: "Email" | "Call" | "WhatsApp";
  contactName: string;
  topic: string;
  summary: string;
  followUp: string;
  priority: "Routine" | "High" | "Critical";
};

const emailTemplates: EmailTemplate[] = [
  {
    id: "guide-application",
    category: "Guide Applications",
    subject: "We received your IN-GUIDE application",
    responseTime: "Send within 2 hours",
    description:
      "Warm acknowledgement with document checklist and verification reassurance.",
    tone: "Grateful, professional mentor",
    preview: "Thank you for applying to join our network. We will review your dossier within 48 hours...",
    body: `Subject: We received your IN-GUIDE application\n\nHello {{guide_name}},\n\nThank you for applying to join IN-GUIDE's family of verified Moroccan guides. We truly value the dedication you bring to showcasing our country with authenticity and care.\n\nWhat happens next:\n• We start a full review of your dossier within 48 hours.\n• One of our senior verifiers will contact you if we need clarification on any document.\n• Once verified, you'll receive your onboarding kit with brand standards and payout details.\n\nTo keep the process smooth, please confirm you have attached:\n- Government-issued ID (front and back).\n- Proof of guiding license or tourism accreditation.\n- Two recent guest reviews or professional references.\n- Updated tour specialties and operating regions.\n\nSafety is non-negotiable for us. Every guide is personally vetted so travelers can explore Morocco with total peace of mind. If you have questions during the review, reply to this email or reach us on WhatsApp at +212 6 00 00 00 00.\n\nAgain, thank you for your professionalism and the pride you take in welcoming guests to Morocco.\n\nWarm regards,\n{{agent_name}}\nIN-GUIDE Support | support@in-guide.com\n`,
    checklist: [
      "Attach onboarding guide PDF once approved",
      "Flag missing documents for verification team",
      "Update guide tracker with response timestamp",
    ],
  },
  {
    id: "booking-confirmation",
    category: "Traveler Bookings",
    subject: "Your IN-GUIDE experience is confirmed",
    responseTime: "Immediate",
    description:
      "Confident confirmation with itinerary snapshot and payment reminder.",
    tone: "Concierge-level reassurance",
    preview: "We are thrilled to confirm your private tour with...",
    body: `Subject: Your IN-GUIDE experience is confirmed\n\nHello {{traveler_name}},\n\nWe are thrilled to confirm your upcoming IN-GUIDE experience. Your local host, {{guide_name}}, is preparing a tailor-made visit that balances authentic discovery with trusted safety.\n\nHere is a quick snapshot of your booking:\n• Date & Time: {{date_time}}\n• Meeting Point: {{meeting_point}}\n• Experience Highlights: {{top_highlights}}\n• Group Size: {{group_size}} guests\n\nPayment options:\n1. Stripe (recommended for instant confirmation): {{stripe_link}}\n2. PayPal: paypal.me/inguide (reference {{booking_reference}})\n3. Cash on arrival: sealed envelope, exact amount only\n4. Bank transfer: IBAN MA64 0018 0000 1234 5678 9012 345\n\nPlease complete payment within 24 hours to keep your timeslot reserved. Once paid, we will send your detailed briefing, guide contact card, and emergency hotline.\n\nTravel confidently—every IN-GUIDE partner is verified, insured, and continuously performance-checked.\n\nIf you need to customize, reschedule, or cancel, just reply here or call us at +212 5 35 00 00 00.\n\nWarm wishes,\n{{agent_name}}\nIN-GUIDE Concierge Desk\n`,
    checklist: [
      "Attach PDF briefing once payment confirmed",
      "Log booking in traveler tracker with status",
      "Notify assigned guide via partner Slack channel",
    ],
  },
  {
    id: "payment-followup",
    category: "Payments",
    subject: "Friendly reminder: secure your IN-GUIDE reservation",
    responseTime: "Set follow-up at 24 hours",
    description:
      "Gentle reminder that keeps reservation warm without pressure.",
    tone: "Reassuring and proactive",
    preview: "Just a friendly reminder that we are holding your reservation for...",
    body: `Subject: Friendly reminder: secure your IN-GUIDE reservation\n\nHello {{traveler_name}},\n\nJust a friendly reminder that we are holding your {{experience_name}} reservation with {{guide_name}} until {{payment_deadline}}. We completely understand travel planning can take a moment, so feel free to choose the payment method that suits you best:\n\n• Stripe (instant confirmation): {{stripe_link}}\n• PayPal: paypal.me/inguide\n• Bank transfer: IBAN MA64 0018 0000 1234 5678 9012 345 (send proof to payments@in-guide.com)\n\nIf you prefer to pay cash on the day, let us know so we can note it for the guide and share the secure handover protocol.\n\nYour safety and comfort are paramount. Every IN-GUIDE host is vetted, licensed, and supported by our 24/7 concierge team.\n\nJust reply to this email or call +212 5 35 00 00 00 if you need anything adjusted—we are here for you.\n\nWarm regards,\n{{agent_name}}\nIN-GUIDE Concierge\n`,
    checklist: [
      "Update payment tracker with reminder timestamp",
      "Pause guide calendar if payment overdue 36h",
      "Escalate to finance if second reminder needed",
    ],
  },
  {
    id: "support-escalation",
    category: "Support & Incidents",
    subject: "We are on it: support request received",
    responseTime: "Under 30 minutes",
    description:
      "Immediate reassurance with clear next steps and safety priorities.",
    tone: "Calm and authoritative",
    preview: "Thank you for contacting IN-GUIDE support. Your safety and comfort are our top priority...",
    body: `Subject: We are on it: support request received\n\nHello {{traveler_name}},\n\nThank you for contacting IN-GUIDE support. Your safety and comfort are our top priority and I am personally coordinating the next steps for you.\n\nHere is what happens within the next 15 minutes:\n• Your dedicated case reference is {{case_reference}}.\n• I am notifying our local operations lead and your assigned guide.\n• You will receive an update by phone at {{callback_time}} or sooner.\n\nIf this is an urgent safety matter, please remain where you feel secure. Our emergency hotline is available 24/7 at +212 6 61 00 00 00.\n\nThank you for your patience—we appreciate you trusting us to host your Moroccan journey.\n\nWith care,\n{{agent_name}}\nIN-GUIDE Support Desk\n`,
    checklist: [
      "Create incident card in support board",
      "Set callback timer for assigned agent",
      "Send escalation summary to myyazid89go@gmail.com",
    ],
  },
];

const callScripts: CallScript[] = [
  {
    id: "booking-call",
    scenario: "Traveler booking inquiry",
    objective: "Clarify expectations, confirm availability, move to payment instructions.",
    greeting:
      "Thank you for calling IN-GUIDE Support, this is {{agent_name}}. May I have your name and the experience you're interested in?",
    verification: [
      "Traveler full name",
      "Preferred tour date and group size",
      "Safety considerations (mobility, dietary, accessibility)",
    ],
    flow: [
      {
        title: "Paint the experience",
        detail:
          "Describe highlights tailored to the caller's interest and mention guide credentials to build trust.",
      },
      {
        title: "Confirm availability",
        detail:
          "Check guide calendar, offer two time slots, and lock provisional hold with deadline.",
      },
      {
        title: "Walk through payments",
        detail:
          "Offer Stripe first, then PayPal, bank transfer, and cash as fallback. Mention secure handling protocol.",
      },
      {
        title: "Reassure safety",
        detail:
          "Highlight guide vetting, insurance coverage, and 24/7 concierge line.",
      },
    ],
    reassurance:
      "Every IN-GUIDE experience is verified for authenticity, and you have direct support before, during, and after the tour.",
    closing:
      "I'll email your confirmation and payment instructions within 5 minutes. Is there anything else I can personalize for you today?",
  },
  {
    id: "guide-onboarding",
    scenario: "Guide application support",
    objective: "Collect missing documents and reinforce brand standards.",
    greeting:
      "IN-GUIDE Support, this is {{agent_name}}. Thank you for your interest in partnering with us. Could I confirm your full name and operating region?",
    verification: [
      "Identity document on file",
      "Accreditation or license number",
      "Emergency contact on record",
    ],
    flow: [
      {
        title: "Acknowledge expertise",
        detail:
          "Compliment their tenure and specialties to set a collaborative tone.",
      },
      {
        title: "Outline requirements",
        detail:
          "Explain pending documents, share secure upload link, and deadline.",
      },
      {
        title: "Explain verification steps",
        detail:
          "Detail background screening, orientation workshop, and performance reviews.",
      },
      {
        title: "Set expectations",
        detail:
          "Confirm review turnaround within 48 hours and mention escalation route if urgent.",
      },
    ],
    reassurance:
      "We partner closely with guides to co-create unforgettable, safe journeys that honor Moroccan hospitality.",
    closing:
      "Once you email the remaining documents, I'll prioritize your file and keep you updated. Anything else I can support you with today?",
  },
  {
    id: "issue-resolution",
    scenario: "Incident or service recovery",
    objective: "Stabilize the situation, ensure safety, escalate with context.",
    greeting:
      "Thank you for calling IN-GUIDE Support. My name is {{agent_name}} and I will stay with you until this is resolved. Who am I speaking with, and are you currently safe?",
    verification: [
      "Traveler location and contact number",
      "Guide name and booking reference",
      "Immediate needs (medical, logistical, translation)",
    ],
    flow: [
      {
        title: "Stabilize first",
        detail: "Move caller to a safe environment; loop in emergency services if required.",
      },
      {
        title: "Capture the facts",
        detail:
          "Collect timeline, parties involved, and supporting details for admin escalation.",
      },
      {
        title: "Outline next steps",
        detail:
          "Explain who is joining the call, expected timeline, and communication channel.",
      },
      {
        title: "Assure follow-through",
        detail:
          "Commit to a callback within 15 minutes and send written summary to traveler and admin.",
      },
    ],
    reassurance:
      "Your wellbeing is our priority. You have a senior manager assigned and our local operations team mobilized now.",
    closing:
      "I'll remain available on this line. Expect an update shortly, and please reach out directly if anything changes.",
  },
];

const paymentOptions: PaymentOption[] = [
  {
    method: "Stripe",
    summary: "Instant confirmation with automated receipts.",
    steps: [
      "Send secure payment link generated in Stripe dashboard.",
      "Remind traveler to use booking reference in the notes field.",
      "Confirm payment success and trigger briefing email.",
    ],
    note: "Preferred for all international cards. Holds expire after 24 hours if unpaid.",
  },
  {
    method: "PayPal",
    summary: "Useful for guests preferring wallet payments.",
    steps: [
      "Share paypal.me/inguide link with reference code.",
      "Request screenshot or transaction ID for reconciliation.",
      "Update payment log and notify finance to match transfer.",
    ],
    note: "Applies a 3.5% service fee. Add to final invoice if not absorbed by IN-GUIDE.",
  },
  {
    method: "Cash",
    summary: "Accepted for last-minute reservations when secure handover is possible.",
    steps: [
      "Instruct traveler to prepare sealed envelope with exact amount.",
      "Guide verifies amount before tour start with traveler present.",
      "Guide issues handwritten receipt and submits photo to finance.",
    ],
    note: "Only available for experiences under €700. Flag exceptions to admin.",
  },
  {
    method: "Bank transfer",
    summary: "Best for corporate or multi-day itineraries.",
    steps: [
      "Share IBAN MA64 0018 0000 1234 5678 9012 345 and SWIFT BMCEMAMC.",
      "Request transfer proof and expected landing date.",
      "Finance confirms receipt before guide deployment.",
    ],
    note: "Allow 2-3 business days. Do not release final confirmations until cleared.",
  },
];

const escalationTemplates: EscalationTemplate[] = [
  {
    id: "payment-delay",
    label: "Payment delay beyond 36h",
    trigger: "Payment still pending after reminder sequence, guide needs calendar clarity.",
    body: `Subject: Escalation – Payment pending beyond 36 hours ({{booking_reference}})\n\nHi Yazid,\n\nSummary: Payment is still outstanding for {{traveler_name}}'s experience with {{guide_name}} scheduled {{tour_date}}. Stripe link sent {{sent_time}}, reminder issued {{reminder_time}}.\n\nCurrent status:\n- Guide on hold: {{guide_status}}\n- Traveler response: {{traveler_response}}\n- Risk: Potential double-booking if no update by {{deadline}}\n\nRequested action: Approve release of timeslot or authorize partial payment arrangement.\n\nLogged by: {{agent_name}} at {{timestamp}}\n`,
    checklist: [
      "Attach payment log screenshot",
      "Tag finance in internal channel",
      "Update CRM escalation column",
    ],
  },
  {
    id: "incident-report",
    label: "Traveler safety incident",
    trigger: "Any mention of safety concern, injury, or conflict requiring leadership oversight.",
    body: `Subject: URGENT – Traveler safety incident ({{case_reference}})\n\nHi Yazid,\n\nSummary: {{incident_overview}}\n\nImmediate actions taken:\n- Traveler status: {{traveler_status}}\n- Local team engaged: {{team_contact}}\n- Authorities contacted: {{authority_status}}\n\nNext commitments:\n- Phone update scheduled at {{next_update}}\n- Evidence or documentation pending: {{pending_items}}\n\nSupport requested: {{leadership_support}}\n\nLogged by: {{agent_name}} at {{timestamp}}\n`,
    checklist: [
      "Upload call recording summary",
      "Notify legal if injury involved",
      "Document in incident tracker",
    ],
  },
  {
    id: "guide-quality",
    label: "Guide quality concern",
    trigger: "Negative feedback impacting service standards or compliance.",
    body: `Subject: Quality review requested – {{guide_name}} ({{booking_reference}})\n\nHi Yazid,\n\nSummary: {{traveler_name}} reported {{issue_description}} during the {{experience_name}} on {{tour_date}}.\n\nEvidence gathered:\n- Traveler testimony: {{traveler_summary}}\n- Guide response: {{guide_response}}\n- Supporting files: {{supporting_files}}\n\nNext steps proposed:\n- Compensation proposal: {{comp_proposal}}\n- Guide coaching or suspension recommendation: {{guide_action}}\n\nPlease advise on approval so we can respond within SLA.\n\nLogged by: {{agent_name}} at {{timestamp}}\n`,
    checklist: [
      "Store feedback in QA board",
      "Alert guide relations lead",
      "Prepare traveler follow-up template",
    ],
  },
];

const initialLogs: LogEntry[] = [
  {
    id: "log-1",
    timestamp: new Date().toISOString(),
    channel: "Email",
    contactName: "Amina Ghali",
    topic: "Guide application",
    summary: "Acknowledged receipt, awaiting license copy.",
    followUp: "Set reminder for 24h to request missing document.",
    priority: "Routine",
  },
  {
    id: "log-2",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    channel: "Call",
    contactName: "Peter Lawson",
    topic: "Marrakech Medina tour",
    summary: "Confirmed availability, sent Stripe link and itinerary.",
    followUp: "Check payment status tomorrow morning.",
    priority: "High",
  },
];

export default function Home() {
  const [activeTemplate, setActiveTemplate] = useState<EmailTemplate | null>(
    emailTemplates[0],
  );
  const [copiedTemplateId, setCopiedTemplateId] = useState<string | null>(null);
  const [copiedEscalationId, setCopiedEscalationId] = useState<string | null>(
    null,
  );
  const [logEntries, setLogEntries] = useState<LogEntry[]>(initialLogs);
  const [formState, setFormState] = useState({
    contactName: "",
    topic: "",
    channel: "Email" as LogEntry["channel"],
    summary: "",
    followUp: "",
    priority: "Routine" as LogEntry["priority"],
  });

  const stats = useMemo(
    () => [
      {
        label: "Inbox items cleared today",
        value: "18",
        icon: Inbox,
        highlight: "6 guide applications, 8 bookings, 4 support",
      },
      {
        label: "Average first response",
        value: "21m",
        icon: MessageSquareMore,
        highlight: "Goal: under 30 minutes",
      },
      {
        label: "Verified guides onboarded",
        value: "142",
        icon: Users2,
        highlight: "+6 this week",
      },
      {
        label: "Payment success rate",
        value: "97%",
        icon: CreditCard,
        highlight: "Stripe + PayPal combined",
      },
    ],
    [],
  );

  const handleCopy = async (text: string, id: string, type: "template" | "escalation") => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "template") {
        setCopiedTemplateId(id);
        setTimeout(() => setCopiedTemplateId(null), 2000);
      } else {
        setCopiedEscalationId(id);
        setTimeout(() => setCopiedEscalationId(null), 2000);
      }
    } catch (error) {
      console.error("Clipboard copy failed", error);
    }
  };

  const handleSubmitLog = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedSummary = formState.summary.trim();
    if (!trimmedSummary) {
      return;
    }

    const newEntry: LogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      channel: formState.channel,
      contactName: formState.contactName || "N/A",
      topic: formState.topic || "General",
      summary: trimmedSummary,
      followUp: formState.followUp.trim() || "None",
      priority: formState.priority,
    };

    setLogEntries((previous) => [newEntry, ...previous]);
    setFormState({
      contactName: "",
      topic: "",
      channel: "Email",
      summary: "",
      followUp: "",
      priority: "Routine",
    });
  };

  return (
    <div className="min-h-screen px-6 pb-20 pt-14">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <header className="motion-gradient relative overflow-hidden rounded-3xl border border-white/20 bg-white/80 p-10 shadow-xl shadow-emerald-900/10 backdrop-blur">
          <div className="relative flex flex-col gap-6 text-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <p className="text-sm uppercase tracking-[0.4em] text-emerald-700">
                  IN-GUIDE Support Command Center
                </p>
                <h1 className="mt-3 text-4xl font-semibold leading-tight text-slate-900">
                  Concierge communications for Morocco&apos;s trusted travel network
                </h1>
              </div>
              <div className="flex flex-col items-end gap-2 rounded-2xl border border-white/40 bg-white/60 px-6 py-4 text-right text-slate-800">
                <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Escalation hotline
                </span>
                <span className="text-lg font-semibold text-slate-900">
                  myyazid89go@gmail.com
                </span>
                <p className="text-xs text-slate-600">
                  Send summaries for critical cases within 15 minutes.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-slate-700">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-600/10 px-4 py-2 text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                Trusted by vetted guides and 24/7 travelers
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-sky-600/10 px-4 py-2 text-sky-700">
                <BadgeCheck className="h-4 w-4" />
                20+ years of hospitality expertise
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-indigo-600/10 px-4 py-2 text-indigo-700">
                <PhoneCall className="h-4 w-4" />
                Answer every call as “IN-GUIDE Support”
              </span>
            </div>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="card-sheen relative overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-slate-900">
                    {stat.value}
                  </p>
                </div>
                <stat.icon className="h-8 w-8 text-emerald-600" />
              </div>
              <p className="mt-4 text-xs text-slate-500">{stat.highlight}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="card-sheen relative overflow-hidden rounded-3xl border border-[var(--card-border)] bg-[var(--card)] p-8 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">
                  Email response playbook
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Copy, personalize, and send within SLA. Tone: warm, confident, and safety-led.
                </p>
              </div>
              <ClipboardCheck className="h-8 w-8 text-emerald-600" />
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-[0.9fr_1.1fr]">
              <div className="flex flex-col gap-3">
                {emailTemplates.map((template) => {
                  const isActive = activeTemplate?.id === template.id;
                  return (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => setActiveTemplate(template)}
                      className={`rounded-2xl border p-4 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 ${isActive ? "border-emerald-500 bg-emerald-600/5 shadow" : "border-[var(--card-border)] bg-white"}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                            {template.category}
                          </p>
                          <p className="mt-1 text-base font-semibold text-slate-900">
                            {template.subject}
                          </p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                          {template.responseTime}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{template.preview}</p>
                      <p className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-400">
                        Tone: {template.tone}
                      </p>
                    </button>
                  );
                })}
              </div>
              <div className="flex h-full flex-col rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/60 p-5">
                {activeTemplate ? (
                  <div className="flex h-full flex-col gap-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-semibold text-emerald-900">
                          {activeTemplate.subject}
                        </h3>
                        <p className="text-sm text-emerald-800">
                          {activeTemplate.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(activeTemplate.body, activeTemplate.id, "template")}
                        className="inline-flex items-center gap-2 rounded-full border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                      >
                        {copiedTemplateId === activeTemplate.id ? (
                          <>
                            <ClipboardCheck className="h-4 w-4" /> Copied
                          </>
                        ) : (
                          <>
                            <ClipboardCopy className="h-4 w-4" /> Copy template
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="flex-1 whitespace-pre-wrap rounded-2xl border border-emerald-100 bg-white/80 p-5 text-sm text-slate-800 shadow-inner">
                      {activeTemplate.body}
                    </pre>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                        Send checklist
                      </p>
                      <ul className="mt-2 space-y-1 text-sm text-emerald-900">
                        {activeTemplate.checklist.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-600" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-1 items-center justify-center text-sm text-emerald-800">
                    Select a template to preview.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="card-sheen flex flex-col gap-5 rounded-3xl border border-[var(--card-border)] bg-[var(--card)] p-8 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">
                  Call scripts
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Structure every conversation from greeting to closing with confidence.
                </p>
              </div>
              <PhoneCall className="h-8 w-8 text-emerald-600" />
            </div>
            <div className="space-y-5">
              {callScripts.map((script) => (
                <div key={script.id} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {script.scenario}
                    </h3>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600">
                      {script.objective}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-slate-700">
                    <span className="font-semibold text-emerald-700">Greeting:</span> {script.greeting}
                  </p>
                  <div className="mt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Verify before proceeding
                    </p>
                    <ul className="mt-2 space-y-1 text-sm text-slate-700">
                      {script.verification.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Flow
                    </p>
                    <ul className="mt-2 space-y-2 text-sm text-slate-700">
                      {script.flow.map((step) => (
                        <li key={step.title} className="rounded-xl border border-transparent bg-white/60 p-3">
                          <p className="font-semibold text-emerald-700">{step.title}</p>
                          <p>{step.detail}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="mt-3 text-sm text-slate-700">
                    <span className="font-semibold text-emerald-700">Reassure:</span> {script.reassurance}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">
                    <span className="font-semibold text-emerald-700">Closing:</span> {script.closing}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="card-sheen rounded-3xl border border-[var(--card-border)] bg-[var(--card)] p-8 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">
                  Payment playbook
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Tailor instructions to the guest&apos;s preferred method and confirm next actions.
                </p>
              </div>
              <CreditCard className="h-8 w-8 text-emerald-600" />
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {paymentOptions.map((option) => (
                <div key={option.method} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {option.method}
                    </h3>
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{option.summary}</p>
                  <ul className="mt-3 space-y-1 text-sm text-slate-700">
                    {option.steps.map((step) => (
                      <li key={step} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-600" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 rounded-xl bg-white/70 p-3 text-xs font-medium text-slate-600">
                    {option.note}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="card-sheen flex flex-col gap-6 rounded-3xl border border-[var(--card-border)] bg-[var(--card)] p-8 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">
                  Escalation summaries
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Send concise updates to myyazid89go@gmail.com within 15 minutes.
                </p>
              </div>
              <FileSpreadsheet className="h-8 w-8 text-emerald-600" />
            </div>
            <div className="space-y-4">
              {escalationTemplates.map((template) => (
                <div key={template.id} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        {template.label}
                      </h3>
                      <p className="text-sm text-slate-600">Trigger: {template.trigger}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(template.body, template.id, "escalation")}
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                    >
                      {copiedEscalationId === template.id ? (
                        <>
                          <ClipboardCheck className="h-4 w-4" /> Copied
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="h-4 w-4" /> Copy summary
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="mt-3 whitespace-pre-wrap rounded-2xl border border-emerald-100 bg-white/80 p-4 text-sm text-slate-800 shadow-inner">
                    {template.body}
                  </pre>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Attachments & tasks
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-slate-700">
                    {template.checklist.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card-sheen grid gap-8 rounded-3xl border border-[var(--card-border)] bg-[var(--card)] p-8 shadow-sm lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">
                  Communication log
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Record every touchpoint to maintain continuity and accountability.
                </p>
              </div>
              <Inbox className="h-8 w-8 text-emerald-600" />
            </div>
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-left">Timestamp</th>
                    <th className="px-4 py-3 text-left">Channel</th>
                    <th className="px-4 py-3 text-left">Contact</th>
                    <th className="px-4 py-3 text-left">Topic</th>
                    <th className="px-4 py-3 text-left">Summary</th>
                    <th className="px-4 py-3 text-left">Follow up</th>
                    <th className="px-4 py-3 text-left">Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white/80 text-slate-700">
                  {logEntries.map((entry) => {
                    const formattedDate = new Intl.DateTimeFormat("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(entry.timestamp));
                    return (
                      <tr key={entry.id} className="hover:bg-emerald-50/40">
                        <td className="px-4 py-3 align-top text-xs text-slate-500">
                          {formattedDate}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <span className="rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-medium text-emerald-700">
                            {entry.channel}
                          </span>
                        </td>
                        <td className="px-4 py-3 align-top font-medium text-slate-900">
                          {entry.contactName}
                        </td>
                        <td className="px-4 py-3 align-top text-slate-700">
                          {entry.topic}
                        </td>
                        <td className="px-4 py-3 align-top text-slate-600">
                          {entry.summary}
                        </td>
                        <td className="px-4 py-3 align-top text-slate-600">
                          {entry.followUp}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              entry.priority === "Critical"
                                ? "bg-rose-100 text-rose-700"
                                : entry.priority === "High"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {entry.priority}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Log a new interaction
              </h3>
              <p className="text-sm text-slate-600">
                Capture key details immediately after each email or call.
              </p>
            </div>
            <form className="space-y-4" onSubmit={handleSubmitLog}>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Contact name
                  <input
                    value={formState.contactName}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        contactName: event.target.value,
                      }))
                    }
                    className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
                    placeholder="Traveler or guide"
                  />
                </label>
                <label className="flex flex-col text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Topic
                  <input
                    value={formState.topic}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        topic: event.target.value,
                      }))
                    }
                    className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
                    placeholder="Booking, onboarding, support"
                  />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Channel
                  <select
                    value={formState.channel}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        channel: event.target.value as LogEntry["channel"],
                      }))
                    }
                    className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Email">Email</option>
                    <option value="Call">Call</option>
                    <option value="WhatsApp">WhatsApp</option>
                  </select>
                </label>
                <label className="flex flex-col text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Priority
                  <select
                    value={formState.priority}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        priority: event.target.value as LogEntry["priority"],
                      }))
                    }
                    className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Routine">Routine</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col text-xs font-semibold uppercase tracking-wide text-slate-500">
                Summary
                <textarea
                  value={formState.summary}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      summary: event.target.value,
                    }))
                  }
                  className="mt-1 h-24 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
                  placeholder="Key points covered"
                />
              </label>
              <label className="flex flex-col text-xs font-semibold uppercase tracking-wide text-slate-500">
                Follow up commitment
                <textarea
                  value={formState.followUp}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      followUp: event.target.value,
                    }))
                  }
                  className="mt-1 h-20 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
                  placeholder="Next step and deadline"
                />
              </label>
              <button
                type="submit"
                className="w-full rounded-full bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Add to communication log
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
