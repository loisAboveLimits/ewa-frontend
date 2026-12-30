import Image from "next/image";
import SectionTitle from "@/components/ui/SectionTitle";
import { getI18n } from "@/lib/i18n/server";
import { getTeamMembers } from "@/lib/team";

/**
 * Drupal "Team" node of the chairman (node id, not the slug: the slug follows the title, so it
 * changes whenever the name is edited).
 */
const CHAIRMAN_NID = 31;

/** placeholder titles of untranslated entries ("Team 1 - AR") are not a name */
const isPlaceholder = (name: string) => /^team\s*\d+\s*-\s*(en|ar)$/i.test(name.trim());

/**
 * About › Our Team › Chairman Message.
 * From the chairman's Drupal "Team" entry, in the visitor's language: the name is its Title and the
 * message its Content. The heading, "Chairman Message" and the photo are here. The name and text in
 * the dictionaries are used when Drupal can't be reached (or the title is still a placeholder).
 * Styles: .cm-* in app/custom.css.
 */
export default async function ChairmanMessage() {
  const { locale, t } = await getI18n();
  const a = t.about;
  const member = (await getTeamMembers(locale))?.find((m) => m.id === `team-${CHAIRMAN_NID}`) ?? null;
  const name = member?.name && !isPlaceholder(member.name) ? member.name : a.chairmanName;

  return (
    <section id="chairman" className="relative">
      <div className="spacer-40"></div>

      <div className="container mx-auto px-4">
        <SectionTitle>{a.teamTitle}</SectionTitle>

        <div className="cm-msg">
          <div className="cm-head">
            <h3 className="cm-title">{a.chairmanTitle}</h3>
            <p className="cm-name">{name}</p>
          </div>

          <div className="cm-photo">
            <Image
              src="/imgs/others/cm-msg.jpg"
              alt={name}
              fill
              sizes="(min-width: 1100px) 230px, (min-width: 768px) 180px, 150px"
              className="no-flip"
            />
          </div>

          <div className="cm-card">
            <span className="cm-quote cm-quote-open" aria-hidden="true">&ldquo;</span>
            {member?.html ? (
              <div className="cm-text" dangerouslySetInnerHTML={{ __html: member.html }} />
            ) : (
              <div className="cm-text">
                {a.chairmanMessage.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            )}
            <span className="cm-quote cm-quote-close" aria-hidden="true">&rdquo;</span>
          </div>
        </div>
      </div>

      <div className="spacer-40"></div>
    </section>
  );
}
