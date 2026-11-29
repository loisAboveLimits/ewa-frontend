import Image from "next/image";
import SectionTitle from "@/components/ui/SectionTitle";
import { getI18n } from "@/lib/i18n/server";
import { getTeamMember } from "@/lib/team";

/** Drupal Team entry that holds the chairman's message (its Content field). */
const CHAIRMAN_SLUG = "team-1-en";

/**
 * About › Our Team › Chairman Message.
 * Title, name and photo here; the message is the Content of the chairman's Drupal "Team" entry
 * (/team/team-1-en), in the visitor's language — the text in the dictionaries is used when
 * Drupal can't be reached. Styles: .cm-* in app/custom.css.
 */
export default async function ChairmanMessage() {
  const { locale, t } = await getI18n();
  const a = t.about;
  const member = await getTeamMember(CHAIRMAN_SLUG, locale);

  return (
    <section id="chairman" className="relative">
      <div className="spacer-40"></div>

      <div className="container mx-auto px-4">
        <SectionTitle>{a.teamTitle}</SectionTitle>

        <div className="cm-msg">
          <div className="cm-head">
            <h3 className="cm-title">{a.chairmanTitle}</h3>
            <p className="cm-name">{a.chairmanName}</p>
          </div>

          <div className="cm-photo">
            <Image
              src="/imgs/others/cm-msg.jpg"
              alt={a.chairmanName}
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
