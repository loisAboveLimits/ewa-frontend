import DrupalLegalPage from "@/components/policy/DrupalLegalPage";
import { pageMetadata } from "@/lib/i18n/server";

export const generateMetadata = () => pageMetadata("cookies");

/**
 * Cookie Notice — text from Drupal (Content → Pages → "Cookie Notice", slug "cookie-notice",
 * created by ewa_content_api update 10006). Same layout as Terms & Conditions.
 * Linked in the footer where the Privacy Policy used to be.
 */
export default function CookieNoticePage() {
  return <DrupalLegalPage slug="cookie-notice" page="cookies" />;
}