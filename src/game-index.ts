import { auditRules, type AuditRule } from "./data/audits";

export type GameProfile = {
  name: string;
  key: string;
  terms: string[];
  rules: AuditRule[];
};

export function searchKey(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[\s.!·/_-]+/gu, "");
}

function indexGames(rules: AuditRule[]) {
  const profiles = new Map<string, GameProfile>();
  for (const rule of rules) {
    // A slash lists games sharing this rule. Text after a middle dot
    // describes a specialty, not another game.
    const [names, qualifier] = rule.game.split(" · ");
    names.split(" / ").forEach((name, index) => {
      const key = searchKey(name);
      const game: GameProfile = profiles.get(key) ?? { name, key, terms: [key], rules: [] };
      if (index === 0) {
        const slug = searchKey(rule.id.slice(rule.id.indexOf("-") + 1));
        if (!game.terms.includes(slug)) game.terms.push(slug);
      }
      if (qualifier) game.terms.push(searchKey(name + qualifier));
      game.rules.push(rule);
      profiles.set(key, game);
    });
  }
  return [...profiles.values()];
}

export const games = indexGames(auditRules);

export function preparationUrl(rule: AuditRule, game?: GameProfile) {
  const profile = game?.rules.includes(rule) ? game : games.find(item => item.rules.includes(rule));
  const params = new URLSearchParams({ prepare: rule.id });
  if (profile) params.set("game", profile.key);
  return "/audits/?" + params + "#review-group";
}

export function exactGame(value: string) {
  const key = searchKey(value);
  return games.find(game => game.terms.includes(key));
}

export function matchingRules(value: string) {
  const key = searchKey(value);
  const exact = exactGame(value);
  if (exact) return new Set(exact.rules.map(rule => rule.id));
  const ids = new Set<string>();
  for (const game of games) {
    if (game.terms.some(term => term.includes(key))) {
      for (const rule of game.rules) ids.add(rule.id);
    }
  }
  for (const rule of auditRules) {
    if (searchKey(rule.game).includes(key)) ids.add(rule.id);
  }
  return ids;
}
