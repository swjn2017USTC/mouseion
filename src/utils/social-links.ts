/**
 * Labelled link lists derived from `site.socials`.
 *
 * The footer, the About page, and any other "where else to find me" surface all need the same
 * list; building it once keeps the labels and the order identical everywhere and means adding a
 * social profile is a one-line config change.
 *
 * Only configured links are returned — an unset social never renders.
 */

import { site } from '@config/site';
import { withBase } from '@utils/base';

export interface LabeledLink {
  /** Visible label, e.g. `GitHub`. */
  label: string;
  /** Absolute or site-relative href. */
  href: string;
  /** True for links that leave the site (open in a new tab, print with their URL). */
  external: boolean;
}

/**
 * Build the labelled link list for the site owner.
 *
 * Order is deliberate: reader-facing first (CV, email), then the academic profiles, then the
 * code/long-form presence, then the feed.
 */
export function labeledProfileLinks(): LabeledLink[] {
  const s = site.socials;
  const links: LabeledLink[] = [];

  if (s.cv_pdf) {
    links.push({ label: 'CV', href: withBase(s.cv_pdf), external: false });
  }
  if (s.email) {
    links.push({ label: 'Email', href: `mailto:${s.email}`, external: false });
  }
  if (s.scholar_userid) {
    links.push({
      label: 'Scholar',
      href: `https://scholar.google.com/citations?user=${s.scholar_userid}`,
      external: true,
    });
  }
  if (s.orcid_id) {
    links.push({ label: 'ORCID', href: `https://orcid.org/${s.orcid_id}`, external: true });
  }
  if (s.inspire_id) {
    links.push({
      label: 'InspireHEP',
      href: `https://inspirehep.net/authors/${s.inspire_id}`,
      external: true,
    });
  }
  if (s.github_username) {
    links.push({
      label: 'GitHub',
      href: `https://github.com/${s.github_username}`,
      external: true,
    });
  }
  if (s.gitlab_username) {
    links.push({
      label: 'GitLab',
      href: `https://gitlab.com/${s.gitlab_username}`,
      external: true,
    });
  }
  if (s.mastodon_url) {
    links.push({ label: 'Mastodon', href: s.mastodon_url, external: true });
  }
  if (s.bluesky_handle) {
    links.push({
      label: 'Bluesky',
      href: `https://bsky.app/profile/${s.bluesky_handle}`,
      external: true,
    });
  }
  if (s.rss_icon) {
    links.push({ label: 'RSS', href: `${site.base}/rss.xml`, external: false });
  }

  return links;
}
