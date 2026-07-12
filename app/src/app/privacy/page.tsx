import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LegalArticle } from "@/components/legal-article";
import { privacyDoc } from "@/lib/legal";

export const metadata: Metadata = {
  title: privacyDoc.metaTitle,
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader variant="subpage" />
      <LegalArticle doc={privacyDoc} />
      <SiteFooter />
    </>
  );
}
