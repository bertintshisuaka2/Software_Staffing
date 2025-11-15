import { drizzle } from "drizzle-orm/mysql2";
import { agencies } from "../drizzle/schema";
import * as fs from "fs";

const db = drizzle(process.env.DATABASE_URL!);

async function seedAgencies() {
  const agenciesData = JSON.parse(fs.readFileSync("agencies_seed.json", "utf-8"));
  
  console.log(`Seeding ${agenciesData.length} agencies...`);
  
  for (const agency of agenciesData) {
    await db.insert(agencies).values({
      userId: 1, // Default to first user, will be updated when user logs in
      ...agency,
    }).onDuplicateKeyUpdate({ set: { name: agency.name } });
  }
  
  console.log("✓ All agencies seeded successfully!");
  process.exit(0);
}

seedAgencies().catch((error) => {
  console.error("Error seeding agencies:", error);
  process.exit(1);
});
