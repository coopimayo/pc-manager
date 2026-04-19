import "dotenv/config";
// Seed orchestrator — runs all seed scripts in FK dependency order:
// 2024-species → spells → equipment → feats → (srd species skipped) → classes → subclasses → backgrounds → 2024-overrides
import { seedSrdData } from "./srd-fetch";
import { seed2024Overrides } from "./2024-overrides";
import { seed2024Species } from "./species-2024";
import { seedExtraSpecies } from "./species-extra";

async function main() {
  console.log("🌱 Seeding database...");
  // Seed 2024 species first so the SRD fetch skips its own species seeding
  await seed2024Species();
  await seedExtraSpecies();
  await seedSrdData();
  await seed2024Overrides();
  console.log("✅ Seeding complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
