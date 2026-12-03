import { defineQuery, stegaClean } from "next-sanity";
import { cacheTag } from "next/cache";
import { Download, ExternalLink, Mail } from "lucide-react";

import { contact } from "@/content/contact";
import { sanityFetch, type DynamicFetchOptions } from "@/sanity/lib/live";
import { button } from "@/components/button";
import CopyButton from "@/components/copy-button";
import LocalTime from "./local-time";

const CONTACT_QUERY =
  defineQuery(`*[_id == "homePage" && _type == "homePage"][0]{
  email,
  resume {
    asset-> {
      originalFilename,
      url,
      extension
    }
  },
  links,
  location,
  timeZone   
}`);
export default async function Contact(options: DynamicFetchOptions) {
  "use cache";
  cacheTag("homePage");

  const { data: contactData } = await sanityFetch({
    query: CONTACT_QUERY,
    ...options,
  });

  return (
    <section id="contact">
      <h2 className="font-mono text-sm text-ink-muted mb-4">Contact</h2>

      <p className="text-4xl md:text-5xl lg:text-6xl tracking-tight space-x-1 font-display">
        <span className="">Building something?</span>
        <span className="italic text-ink-muted">Let&apos;s talk.</span>
      </p>

      <p className="text-lg text-ink-muted mb-4 mt-6 md:w-105">
        Email is the fastest way to reach me. Everything else lives here too.
      </p>

      <div>
        {contactData?.email && (
          <div className="flex gap-4 first:border-t border-b border-line py-4 items-center">
            <span className="font-mono text-sm text-ink-muted w-20 shrink-0">
              Email
            </span>
            <span className="truncate flex-1">{contactData.email}</span>
            <div className="flex gap-2">
              <CopyButton value={contactData.email} />
              <a
                href={`mailto:${contactData.email}`}
                className={button({ intent: "secondary", size: "small" })}
              >
                <Mail className="size-4" /> Email me
              </a>
            </div>
          </div>
        )}
        {contactData?.resume && (
          <div className="flex gap-4 first:border-t border-b border-line py-4 items-center">
            <span className="font-mono text-sm text-ink-muted w-20 shrink-0">
              Resume
            </span>
            <span className="truncate flex-1">
              {contactData.resume.asset?.originalFilename}
            </span>
            <div className="flex gap-2">
              <a
                href={contactData.resume.asset?.url}
                className={button({ intent: "secondary", size: "small" })}
              >
                <Download className="size-4" />{" "}
                {contactData.resume.asset?.extension?.toUpperCase()}
              </a>
            </div>
          </div>
        )}
        {contactData?.links && contactData.links.length > 0 && (
          <>
            {contactData.links.map((link, index) => (
              <div
                key={index}
                className="flex gap-4 first:border-t border-b border-line py-4 items-center"
              >
                <span className="font-mono text-sm text-ink-muted w-20 shrink-0">
                  {link.label}
                </span>
                <span className="truncate flex-1">
                  {link.url?.replace(/^https?:\/\/(www\.)?/, "")}
                </span>
                <a
                  href={link.url}
                  className={button({ intent: "secondary", size: "small" })}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <ExternalLink className="size-4" />
                </a>
              </div>
            ))}
          </>
        )}
        {contactData?.location && (
          <div className="flex gap-4 first:border-t border-b border-line py-4 items-center">
            <span className="font-mono text-sm text-ink-muted w-20 shrink-0">
              Based in
            </span>
            <span className="truncate flex-1">{contactData.location}</span>
            <LocalTime timeZone={stegaClean(contactData.timeZone)} />
          </div>
        )}
        {/* {contact.map((item, index) => (
          <div
            key={index}
            className="flex gap-4 first:border-t border-b border-line py-4 items-center"
          >
            <span className="font-mono text-sm text-ink-muted w-20 shrink-0">
              {item.label}
            </span>
            <span className="truncate flex-1">{item.value}</span>
            {item.button}
          </div>
        ))} */}
      </div>
    </section>
  );
}
