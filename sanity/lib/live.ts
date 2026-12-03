// Querying with "sanityFetch" will keep content automatically updated
// Before using it, import and render "<SanityLive />" in your layout, see
// https://github.com/sanity-io/next-sanity#live-content-api for more information.
import { cookies, draftMode } from "next/headers";
import {
  defineLive,
  resolvePerspectiveFromCookies,
  type LivePerspective,
} from "next-sanity/live";
import { client } from "./client";

const token = process.env.SANITY_PREVIEW_TOKEN;

// Strict mode makes every caller pass `perspective` and `stega`, so sanityFetch never reads
// cookies() itself — that's not allowed inside a "use cache" scope.
export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: token,
  browserToken: token,
  strict: true,
});

export interface DynamicFetchOptions {
  perspective: LivePerspective;
  stega: boolean;
}

export const publishedFetchOptions: DynamicFetchOptions = {
  perspective: "published",
  stega: false,
};

// Resolve draft-mode options outside "use cache", then pass them into cached components as props.
export async function getDynamicFetchOptions(): Promise<DynamicFetchOptions> {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return publishedFetchOptions;

  const perspective = await resolvePerspectiveFromCookies({
    cookies: await cookies(),
  });
  return { perspective: perspective ?? "drafts", stega: true };
}
