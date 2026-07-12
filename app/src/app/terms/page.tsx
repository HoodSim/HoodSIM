import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LegalArticle } from "@/components/legal-article";
import { termsDoc } from "@/lib/legal";

export const metadata: Metadata = {
  title: termsDoc.metaTitle,
};

export default function TermsPage() {
  return (
    <>
      <SiteHeader variant="subpage" />
      <LegalArticle doc={termsDoc} />
      <SiteFooter />
    </>
  );
}
