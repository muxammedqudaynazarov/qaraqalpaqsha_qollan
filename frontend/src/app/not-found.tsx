import { SiteChrome } from "@/components/SiteChrome";
import NotFound from "./(site)/not-found";

/** Hech qaysi route'ga mos kelmagan manzillar uchun (sayt qobig'i bilan). */
export default function GlobalNotFound() {
  return (
    <SiteChrome>
      <NotFound />
    </SiteChrome>
  );
}
