import { getDb } from "./sqlite";
import { DEFAULT_TRIGGER_TERMS } from "../data/triggerTerms";

export async function seedTriggerTermsIfEmpty(): Promise<void> {
  const db = await getDb();

  const countRes = await db.query("SELECT COUNT(*) as count FROM trigger_terms;");
  const count = Number(countRes.values?.[0]?.count ?? 0);

  if (count > 0) return;

  const sql = `
    INSERT INTO trigger_terms
    (term, category, weight, ageGroup, language, source, isPhrase)
    VALUES (?, ?, ?, ?, ?, ?, ?);
  `;

  for (const item of DEFAULT_TRIGGER_TERMS) {
    await db.run(sql, [
      item.term,
      item.category,
      item.weight,
      item.ageGroup,
      item.language,
      item.source,
      item.isPhrase,
    ]);
  }
}