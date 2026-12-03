import type { BlockContent } from "@/sanity.types";
import { PortableText } from "next-sanity";

export default function RichText({ children }: { children: BlockContent }) {
  return <PortableText value={children} />;
}
