"use client"

import Link from "next/link"
import { HelpCircle, MessageCircle, Phone, Mail, MapPin, ChevronDown, ArrowRight } from "lucide-react"

// Contact details for the support team
const SUPPORT = {
  phoneDisplay: "+91 82600 80050",
  phoneHref: "tel:+918260080050",
  whatsapp: "https://wa.me/918260080050",
  email: "info@zepresearch.com",
  address: "Flat No: 202, Plot No. 2028/2044, Sai Aarti Enclave, Behind Tanishq, Chandrasekharpur, Bhubaneswar, India",
  maps: "https://maps.app.goo.gl/73u1WJGmRFRKxnd17",
}

const CHANNELS = [
  {
    icon: MessageCircle,
    tone: "green",
    title: "WhatsApp",
    text: "Fastest way to reach us for registration and payment questions.",
    action: "Chat on WhatsApp",
    href: SUPPORT.whatsapp,
    external: true,
  },
  {
    icon: Phone,
    tone: "blue",
    title: "Call Us",
    text: SUPPORT.phoneDisplay,
    action: "Call now",
    href: SUPPORT.phoneHref,
  },
  {
    icon: Mail,
    tone: "purple",
    title: "Email",
    text: SUPPORT.email,
    action: "Send an email",
    href: `mailto:${SUPPORT.email}`,
  },
  {
    icon: MapPin,
    tone: "orange",
    title: "Office",
    text: SUPPORT.address,
    action: "Get directions",
    href: SUPPORT.maps,
    external: true,
  },
]

const FAQS = [
  {
    q: "How do I get my participation certificate?",
    a: (
      <>
        Once your conference has ended, open <Link href="/dashboard/conferences">My Conferences</Link> and
        use <strong>Request Certificate</strong>. Issued certificates appear under{" "}
        <Link href="/dashboard/certificates">Certificates</Link>.
      </>
    ),
  },
  {
    q: "My registration is not showing on the dashboard.",
    a: "Registrations are linked to the email you registered with. Make sure you are signed in with the same email, then press Refresh on the dashboard. If it still doesn't appear, contact us with your payment reference.",
  },
  {
    q: "How do I submit or update my paper?",
    a: (
      <>
        Go to <Link href="/dashboard/conference-submissions">Conf. Submissions</Link> for conference papers
        or <Link href="/dashboard/submissions">Journal Submissions</Link> for journals. To replace a file
        already submitted, contact support with your submission ID.
      </>
    ),
  },
  {
    q: "Where can I find the conference proceedings?",
    a: (
      <>
        Published proceedings are listed on the{" "}
        <a href="https://www.zepresearch.com/past-conferences-proceedings" target="_blank" rel="noopener noreferrer">
          proceedings page
        </a>
        .
      </>
    ),
  },
  {
    q: "Can I change my registration details or cancel?",
    a: "Contact our team on WhatsApp or email with your registration details and we will help you with changes or our cancellation policy.",
  },
]

export default function SupportPage() {
  return (
    <div className="zd">
      <section className="zd-card">
        <header className="zd-card-head" style={{ marginBottom: 6 }}>
          <h2>
            <span className="zd-head-icon blue"><HelpCircle size={18} /></span>
            Support
          </h2>
        </header>
        <p className="zd-muted">
          Questions about registrations, submissions or certificates? Our team is here to help.
        </p>
      </section>

      <div className="zd-info-grid fade-in-up">
        {CHANNELS.map(({ icon: Icon, tone, title, text, action, href, external }) => (
          <article key={title} className="zd-card zd-info-card">
            <Icon size={24} className={`zd-tone-${tone}`} />
            <h3>{title}</h3>
            <p className="zd-muted">{text}</p>
            <a
              href={href}
              className="zd-link"
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {action} <ArrowRight size={14} />
            </a>
          </article>
        ))}
      </div>

      <section className="zd-card fade-in-up fade-in-up-delay-1">
        <header className="zd-card-head small">
          <h2>Frequently Asked Questions</h2>
        </header>
        <div className="zd-faq">
          {FAQS.map(({ q, a }) => (
            <details key={q}>
              <summary>
                {q}
                <ChevronDown size={16} />
              </summary>
              <div className="zd-faq-answer">{a}</div>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
