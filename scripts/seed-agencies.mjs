import { drizzle } from 'drizzle-orm/mysql2';
import { agencies } from '../drizzle/schema.ts';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function seedAgencies(userId) {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL not set');
    process.exit(1);
  }

  const db = drizzle(process.env.DATABASE_URL);
  
  // Read agencies from JSON file
  const agenciesData = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../agencies_seed.json'), 'utf-8')
  );

  console.log(`Seeding ${agenciesData.length} agencies for user ${userId}...`);

  for (const agency of agenciesData) {
    try {
      await db.insert(agencies).values({
        userId: userId,
        name: agency.name,
        website: agency.website || null,
        careersUrl: agency.careersUrl || null,
        phone: agency.phone || null,
        email: agency.email || null,
        contactForm: agency.contactForm || null,
        services: agency.services || null,
        specialties: agency.specialties || null,
        tier: agency.tier,
        notes: agency.notes || null,
      });
      console.log(`✓ Added ${agency.name}`);
    } catch (error) {
      console.error(`✗ Failed to add ${agency.name}:`, error.message);
    }
  }

  console.log('Seeding complete!');
  process.exit(0);
}

// Get userId from command line argument
const userId = parseInt(process.argv[2]);
if (!userId || isNaN(userId)) {
  console.error('Usage: node seed-agencies.mjs <userId>');
  console.error('Example: node seed-agencies.mjs 1');
  process.exit(1);
}

seedAgencies(userId);
