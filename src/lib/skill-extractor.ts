import type { SkillDefinition, SkillExtractionResult } from "@/lib/types";

export interface SkillDefinitionWithCase extends SkillDefinition {
  caseSensitive?: boolean;
}

const HTML_TAG_RE = /<[^>]+>/g;
const WS_RE = /\s+/g;

export function cleanTextForExtraction(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(HTML_TAG_RE, " ")
    .replace(WS_RE, " ")
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function compileSkillRegex(skill: SkillDefinitionWithCase): RegExp {
  if (skill.matchPattern) {
    const flags = skill.caseSensitive ? "g" : "gi";
    return new RegExp(skill.matchPattern, flags);
  }
  const aliases = [...skill.aliases]
    .filter((a) => a.trim().length > 0)
    .sort((a, b) => b.length - a.length)
    .map((a) => escapeRegExp(a).replace(/\\? /g, "\\s+"));
  return new RegExp(`(?<![a-zA-Z0-9])(${aliases.join("|")})(?![a-zA-Z0-9])`, "gi");
}

export function extractSkillsFromText(
  rawText: string,
  skills: SkillDefinitionWithCase[]
): SkillExtractionResult {
  const cleaned = cleanTextForExtraction(rawText);
  if (!cleaned) {
    return { skillIds: [], matchedTerms: {} };
  }

  const foundIds = new Set<string>();
  const matchedTerms: Record<string, string[]> = {};

  for (const skill of skills) {
    if (!skill.matchPattern && skill.aliases.length === 0) continue;
    const regex = compileSkillRegex(skill);
    const matches = cleaned.match(regex);
    if (matches && matches.length > 0) {
      foundIds.add(skill.id);
      matchedTerms[skill.id] = Array.from(new Set(matches.map((m) => m.trim())));
    }
  }

  return {
    skillIds: Array.from(foundIds).sort(),
    matchedTerms,
  };
}
