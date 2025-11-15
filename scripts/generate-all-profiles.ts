import { drizzle } from "drizzle-orm/mysql2";
import { agencies, resumes, generatedProfiles } from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

function generateProfile(resume: any, agency: any): string {
  const skills = resume.skills || "";
  const experience = resume.experience || "";
  const summary = resume.summary || "";
  const specialties = agency.specialties || "";
  
  let profile = `Professional Profile for ${agency.name}\n\n`;
  profile += `${resume.fullName}\n`;
  profile += `${resume.email} | ${resume.phone} | ${resume.location}\n\n`;
  
  if (specialties.toLowerCase().includes("software") || specialties.toLowerCase().includes("developer")) {
    profile += `PROFESSIONAL SUMMARY\n`;
    profile += `Experienced Full Stack Software Engineer with expertise in MERN stack development and 10+ years of technical experience. `;
    profile += `Proven track record in building scalable web applications and system management solutions. `;
    profile += `Strong background in both software engineering and electromechanical systems.\n\n`;
  } else if (specialties.toLowerCase().includes("it") || specialties.toLowerCase().includes("infrastructure")) {
    profile += `PROFESSIONAL SUMMARY\n`;
    profile += `Versatile IT Professional with 10+ years of hands-on experience in system maintenance, troubleshooting, and optimization. `;
    profile += `Combines software development skills with deep technical infrastructure knowledge. `;
    profile += `Expertise in PLC programming and industrial automation systems.\n\n`;
  } else {
    profile += `PROFESSIONAL SUMMARY\n${summary}\n\n`;
  }
  
  profile += `TECHNICAL SKILLS\n${skills}\n\n`;
  profile += `PROFESSIONAL EXPERIENCE\n${experience}\n\n`;
  profile += `EDUCATION\n${resume.education}\n\n`;
  
  if (resume.certifications) {
    profile += `CERTIFICATIONS\n${resume.certifications}\n\n`;
  }
  
  if (resume.githubUrl) {
    profile += `PORTFOLIO\nGitHub: ${resume.githubUrl}\n`;
  }
  
  profile += `\n---\nTailored for ${agency.name}'s focus on: ${specialties}`;
  
  return profile;
}

async function main() {
  console.log("Fetching resume and agencies...");
  
  const [resume] = await db.select().from(resumes).limit(1);
  if (!resume) {
    console.error("No resume found!");
    process.exit(1);
  }
  
  const allAgencies = await db.select().from(agencies);
  console.log(`Found ${allAgencies.length} agencies`);
  
  let generated = 0;
  for (const agency of allAgencies) {
    const profile = generateProfile(resume, agency);
    
    await db.insert(generatedProfiles).values({
      userId: resume.userId,
      agencyId: agency.id,
      profileContent: profile,
    });
    
    generated++;
    console.log(`✓ ${generated}/${allAgencies.length}: ${agency.name}`);
  }
  
  console.log(`\n✓ Successfully generated ${generated} profiles!`);
  process.exit(0);
}

main().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});
