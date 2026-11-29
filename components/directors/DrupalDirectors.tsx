import DirectorsCarousel, { type Director } from "@/components/directors/Directors";
import ManagementSlider from "@/components/directors/Management";
import { getLocale } from "@/lib/i18n/server";
import { getTeamGroups, type TeamMember } from "@/lib/team";

/** A Drupal team member as a slider photo (members without a photo are left out). */
const toDirectors = (members: TeamMember[]): Director[] =>
  members
    .filter((m) => m.image)
    .map((m) => ({ src: m.image!, name: m.name, position: m.position || undefined, href: m.href }));

/**
 * Board of Directors panorama (#directors): Drupal "Team" content with Team Type "Board Member",
 * in the visitor's language. Falls back to the built-in photos when Drupal has none or can't be reached.
 *
 *   <DrupalDirectors />
 */
export default async function DrupalDirectors() {
  const groups = await getTeamGroups(await getLocale());
  return <DirectorsCarousel directors={groups ? toDirectors(groups.board) : undefined} />;
}

/**
 * Our Management slider: Team Type "Management" or "CEO". Shows nothing when there are none.
 *
 *   <DrupalManagement />
 */
export async function DrupalManagement() {
  const groups = await getTeamGroups(await getLocale());
  return <ManagementSlider people={groups ? toDirectors(groups.management) : []} />;
}
