"use client";

import Link from "next/link";
import {
  ArrowUp,
  ChalkboardTeacher,
  EnvelopeSimple,
  GraduationCap,
  MapPin,
  Phone,
  Clock,
  ShieldCheck,
} from "@phosphor-icons/react";

interface PublicFooterProps {
  academy: string;
  contactAddress?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export function PublicFooter({
  academy,
  contactAddress = "Kalka Mata Road",
  contactEmail = "admissions@nsacademy.edu",
  contactPhone = "+91 98765 43210",
}: PublicFooterProps) {
  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface/50 text-ink mt-auto">
      {/* Top Value Banner */}
      <div className="border-b border-line/60 bg-surface/80">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6 py-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <GraduationCap size={22} weight="duotone" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Structured Curriculum</p>
              <p className="text-xs text-muted">Rigorous foundation & batch-focused mentorship</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ChalkboardTeacher size={22} weight="duotone" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Faculty Led</p>
              <p className="text-xs text-muted">Continuous evaluation, testing & feedback</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ShieldCheck size={22} weight="duotone" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Integrated Desks</p>
              <p className="text-xs text-muted">Dedicated portals for students, teachers & admins</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand & Address */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-on-primary font-bold text-base shadow-xs transition-transform group-hover:scale-105 font-logo">
                {academy.charAt(0) || "N"}
              </span>
              <span className="font-bold text-2xl tracking-wide text-ink group-hover:text-primary transition-colors font-logo">
                {academy}
              </span>
            </Link>
            <p className="text-sm text-muted leading-relaxed max-w-sm">
              A disciplined academic institution offering foundational instruction, individualized faculty coaching, and comprehensive examination mastery.
            </p>
            {contactAddress && (
              <div className="flex items-start gap-2.5 text-xs text-muted pt-2">
                <MapPin size={16} className="shrink-0 text-primary mt-0.5" />
                <span className="leading-snug">{contactAddress}</span>
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-3 space-y-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Academics & Info
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-muted hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted hover:text-primary transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/courses" className="text-muted hover:text-primary transition-colors">
                  Courses
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-muted hover:text-primary transition-colors">
                  Admissions
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted hover:text-primary transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Desks / Portals */}
          <div className="lg:col-span-2 space-y-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Portals
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/login" className="text-muted hover:text-primary transition-colors">
                  Student
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-muted hover:text-primary transition-colors">
                  Faculty
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-muted hover:text-primary transition-colors">
                  Sign In Gateway
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3 space-y-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Contact & Hours
            </p>
            <div className="space-y-2.5 text-sm">
              {contactEmail && (
                <div className="flex items-center gap-2.5 text-muted">
                  <EnvelopeSimple size={16} className="text-primary shrink-0" />
                  <a href={`mailto:${contactEmail}`} className="hover:text-primary transition-colors truncate">
                    {contactEmail}
                  </a>
                </div>
              )}
              {contactPhone && (
                <div className="flex items-center gap-2.5 text-muted">
                  <Phone size={16} className="text-primary shrink-0" />
                  <a href={`tel:${contactPhone.replace(/[^0-9+]/g, "")}`} className="hover:text-primary transition-colors">
                    {contactPhone}
                  </a>
                </div>
              )}
              <div className="flex items-start gap-2.5 text-muted pt-1">
                <Clock size={16} className="text-primary shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed">
                  Study Hall: Mon – Sat<br />8:00 AM – 8:00 PM IST
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sub-Footer Bar */}
        <div className="mt-12 pt-6 border-t border-line/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>© {currentYear} {academy}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hidden sm:inline">Quiet faculty desk at dusk</span>
            <button
              onClick={scrollToTop}
              type="button"
              className="inline-flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer"
              aria-label="Scroll back to top"
            >
              <span>Back to top</span>
              <ArrowUp size={14} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
