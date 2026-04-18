import "dotenv/config";
// Seed orchestrator — runs all seed scripts in FK dependency order:
// spells → equipment → feats → species → classes → subclasses → backgrounds → 2024-overrides
import { seedSrdData } from "./srd-fetch";
import { seed2024Overrides } from "./2024-overrides";

async function main() {
  console.log("🌱 Seeding database...");
  await seedSrdData();
  await seed2024Overrides();
  console.log("✅ Seeding complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
