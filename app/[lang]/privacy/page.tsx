import DrupalLegalPage from "@/components/policy/DrupalLegalPage";
import { pageMetadata } from "@/lib/i18n/server";

export const generateMetadata = () => pageMetadata("privacy");

/**
 * Privacy Policy (PDPL) — text from Drupal (Content → Pages → "Privacy Policy", slug "privacy",
 * created by ewa_content_api update 10004). Same layout as Terms & Conditions. Not in the footer;
 * the old built-in page /privacy-policy is hidden and redirects here.
 */
export default function PrivacyPage() {
  return <DrupalLegalPage slug="privacy" page="privacy" />;
}