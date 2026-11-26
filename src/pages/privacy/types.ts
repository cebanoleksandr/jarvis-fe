/**
 * Privacy policy text, one file per language. Placeholders filled in at
 * render time: {{app}}, {{operator}}, {{email}} (a mailto link), {{llm}},
 * {{sessionDays}}, {{inactiveDays}}.
 */
export type PolicyBlock = { p: string } | { list: string[] };

export interface PolicySection {
  /** Anchor in the URL, the same in every language. */
  id: string;
  title: string;
  blocks: PolicyBlock[];
}

export interface PolicyContent {
  title: string;
  /** `{{date}}` is the formatted effective date. */
  updated: string;
  /** Shown on translations: the English text is the one that applies. */
  translationNote?: string;
  contents: string;
  intro: string[];
  sections: PolicySection[];
}
