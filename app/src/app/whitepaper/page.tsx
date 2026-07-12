import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LegalArticle } from "@/components/legal-article";
import { whitepaperDoc } from "@/lib/whitepaper";

export const metadata: Metadata = {
  title: whitepaperDoc.metaTitle,
};

export default function WhitepaperPage() {
  return (
    <>
      <SiteHeader variant="subpage" />
      <LegalArticle doc={whitepaperDoc} eyebrow="Whitepaper" />
      <SiteFooter />
    </>
  );
}
