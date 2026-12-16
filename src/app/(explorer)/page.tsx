import { JsonLd } from "@/components/layout/JsonLd";
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata, WEBSITE_JSON_LD } from "@/lib/seo";

export const metadata = pageMetadata({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: "/" });

/** The 2D table is rendered by the (explorer) layout; this route only selects it. */
export default function PeriodicTablePage() {
  return <JsonLd data={WEBSITE_JSON_LD} />;
}
