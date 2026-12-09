"use client"

import Link from "next/link"
import {
  GraduationCap,
  BookOpen,
  PenTool,
  Send,
  Presentation,
  FileSearch,
  ScrollText,
  ArrowRight,
  ExternalLink,
} from "lucide-react"

const COURSES_URL = "https://www.zepresearch.com/courses"

const TOPICS = [
  {
    icon: PenTool,
    tone: "blue",
    title: "Research Paper Writing",
    text: "Structure your abstract, methodology and results so reviewers can follow your contribution.",
  },
  {
    icon: FileSearch,
    tone: "purple",
    title: "Literature Review & Citations",
    text: "Find relevant prior work, cite it correctly and avoid plagiarism issues before you submit.",
  },
  {
    icon: Presentation,
    tone: "green",
    title: "Presenting at Conferences",
    text: "Prepare slides and a clear, time-boxed talk for oral and virtual presentation sessions.",
  },
  {
    icon: ScrollText,
    tone: "orange",
    title: "Publishing in Journals",
    text: "Understand peer review, revisions and how to pick the right journal for your paper.",
  },
]

const NEXT_STEPS = [
  { label: "Submit a conference paper", href: "/dashboard/conference-submissions", icon: Send },
  { label: "Browse journals", href: "/dashboard/journals", icon: BookOpen },
  { label: "View my publications", href: "/dashboard/publications", icon: ScrollText },
]

export default function LearningCenterPage() {
  return (
    <div className="zd">
      <section className="zd-card">
        <header className="zd-card-head" style={{ marginBottom: 6 }}>
          <h2>
            <span className="zd-head-icon blue"><GraduationCap size={18} /></span>
            Learning Center
          </h2>
        </header>
        <p className="zd-muted">
          Courses and guides to help you write, present and publish your research with confidence.
        </p>
        <a
          href={COURSES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="zd-btn"
          style={{ marginTop: 16 }}
        >
          Browse All Courses <ExternalLink size={15} />
        </a>
      </section>

      <div className="zd-info-grid fade-in-up">
        {TOPICS.map(({ icon: Icon, tone, title, text }) => (
          <article key={title} className="zd-card zd-info-card">
            <Icon size={24} className={`zd-tone-${tone}`} />
            <h3>{title}</h3>
            <p className="zd-muted">{text}</p>
            <a href={COURSES_URL} target="_blank" rel="noopener noreferrer" className="zd-link">
              View courses <ArrowRight size={14} />
            </a>
          </article>
        ))}
      </div>

      <section className="zd-card fade-in-up fade-in-up-delay-1">
        <header className="zd-card-head small">
          <h2>Put it into practice</h2>
        </header>
        <div className="zd-info-links">
          {NEXT_STEPS.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} className="zd-tile">
              <Icon size={18} className="zd-tone-blue" />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
