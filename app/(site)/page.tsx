import { Suspense } from "react";
import { draftMode } from "next/headers";

import Header from "@/components/header";
import Hero from "@/components/hero";
import Work from "@/components/work";
import Experience from "@/components/experience";
import Contact from "@/components/contact";
import Footer from "@/components/footer";
import {
  getDynamicFetchOptions,
  publishedFetchOptions,
  type DynamicFetchOptions,
} from "@/sanity/lib/live";

export default async function Home() {
  // Published visitors get the static, cached page; draft mode reads cookies at request time.
  if ((await draftMode()).isEnabled) {
    return (
      <Suspense>
        <DraftHome />
      </Suspense>
    );
  }

  return <HomeSections {...publishedFetchOptions} />;
}

async function DraftHome() {
  return <HomeSections {...await getDynamicFetchOptions()} />;
}

function HomeSections(options: DynamicFetchOptions) {
  return (
    <>
      <Header />
      <Hero {...options} />
      <Work {...options} />
      <Experience {...options} />
      <Contact {...options} />
      <Footer />
    </>
  );
}
