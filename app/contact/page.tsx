import Image from "next/image";
import { PublicChrome } from "@/components/public-chrome";
import { ContactForm } from "@/components/contact-form";
import { readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const site = await readDb((db) => db.site);

  return (
    <PublicChrome>
      <section className="relative isolate min-h-[min(48dvh,22rem)] overflow-hidden">
        <Image
          src="/images/campus-corridor.png"
          alt="Quiet corridor at the academy"
          fill
          priority
          className="object-cover object-[center_40%]"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(105deg,oklch(0.18_0.03_330/0.92)_0%,oklch(0.18_0.03_330/0.72)_50%,oklch(0.18_0.03_330/0.35)_100%)]"
          aria-hidden
        />
        <div className="relative mx-auto flex min-h-[min(48dvh,22rem)] max-w-[1120px] flex-col justify-end px-4 pb-10 pt-24 sm:px-6 sm:pb-12">
          <p className="text-sm font-medium text-white/70">{site.academyName}</p>
          <h1 className="mt-3 max-w-[14ch] text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-tight text-white">
            Contact the desk
          </h1>
          <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-white/78 sm:text-lg">
            Admissions, fees, or an existing student query. We read every message.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:items-start">
          <address className="not-italic">
            <h2 className="text-lg font-semibold tracking-tight">Visit or write</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="text-muted">Address</dt>
                <dd className="mt-1 leading-relaxed">{site.contactAddress}</dd>
              </div>
              <div>
                <dt className="text-muted">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${site.contactEmail}`} className="font-medium text-accent hover:underline">
                    {site.contactEmail}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-muted">Phone</dt>
                <dd className="mt-1">
                  <a href={`tel:${site.contactPhone.replace(/\s+/g, "")}`} className="font-medium text-accent hover:underline">
                    {site.contactPhone}
                  </a>
                </dd>
              </div>
            </dl>
          </address>

          <div className="rounded-[10px] border border-line bg-bg p-6 shadow-[var(--shadow)] sm:p-8">
            <h2 className="text-lg font-semibold tracking-tight">Send a message</h2>
            <p className="mt-2 text-sm text-muted">Tell us who you are writing for and what you need.</p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </PublicChrome>
  );
}
