import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  resumes, 
  InsertResume, 
  agencies, 
  InsertAgency, 
  applications, 
  InsertApplication,
  generatedProfiles,
  InsertGeneratedProfile,
  emailHistory,
  InsertEmailHistory,
  documents,
  InsertDocument,
  calendarEvents,
  InsertCalendarEvent
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Resume helpers
export async function getUserResume(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(resumes).where(eq(resumes.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function upsertResume(resume: InsertResume) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getUserResume(resume.userId);
  
  if (existing) {
    await db.update(resumes).set(resume).where(eq(resumes.id, existing.id));
    return { ...existing, ...resume };
  } else {
    const result = await db.insert(resumes).values(resume);
    return { id: Number(result[0].insertId), ...resume };
  }
}

// Agency helpers
export async function getUserAgencies(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(agencies).where(eq(agencies.userId, userId)).orderBy(desc(agencies.createdAt));
}

export async function getAgencyById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(agencies).where(
    and(eq(agencies.id, id), eq(agencies.userId, userId))
  ).limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function createAgency(agency: InsertAgency) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(agencies).values(agency);
  return { id: Number(result[0].insertId), ...agency };
}

export async function updateAgency(id: number, userId: number, data: Partial<InsertAgency>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(agencies).set(data).where(
    and(eq(agencies.id, id), eq(agencies.userId, userId))
  );
  
  return getAgencyById(id, userId);
}

export async function deleteAgency(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(agencies).where(
    and(eq(agencies.id, id), eq(agencies.userId, userId))
  );
}

// Application helpers
export async function getUserApplications(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(applications).where(eq(applications.userId, userId)).orderBy(desc(applications.createdAt));
}

export async function getApplicationById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(applications).where(
    and(eq(applications.id, id), eq(applications.userId, userId))
  ).limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function getApplicationsByAgency(agencyId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(applications).where(
    and(eq(applications.agencyId, agencyId), eq(applications.userId, userId))
  ).orderBy(desc(applications.createdAt));
}

export async function createApplication(application: InsertApplication) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(applications).values(application);
  return { id: Number(result[0].insertId), ...application };
}

export async function updateApplication(id: number, userId: number, data: Partial<InsertApplication>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(applications).set(data).where(
    and(eq(applications.id, id), eq(applications.userId, userId))
  );
  
  return getApplicationById(id, userId);
}

export async function deleteApplication(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(applications).where(
    and(eq(applications.id, id), eq(applications.userId, userId))
  );
}

// Generated Profile helpers
export async function getUserGeneratedProfiles(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(generatedProfiles).where(eq(generatedProfiles.userId, userId)).orderBy(desc(generatedProfiles.generatedAt));
}

export async function getProfilesByAgency(agencyId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(generatedProfiles).where(
    and(eq(generatedProfiles.agencyId, agencyId), eq(generatedProfiles.userId, userId))
  ).orderBy(desc(generatedProfiles.generatedAt));
}

export async function createGeneratedProfile(profile: InsertGeneratedProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(generatedProfiles).values(profile);
  return { id: Number(result[0].insertId), ...profile };
}

export async function getGeneratedProfileById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(generatedProfiles).where(
    and(eq(generatedProfiles.id, id), eq(generatedProfiles.userId, userId))
  ).limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}


// Email History helpers
export async function getUserEmailHistory(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(emailHistory).where(eq(emailHistory.userId, userId)).orderBy(desc(emailHistory.createdAt));
}

export async function getEmailHistoryByAgency(agencyId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(emailHistory).where(
    and(eq(emailHistory.agencyId, agencyId), eq(emailHistory.userId, userId))
  ).orderBy(desc(emailHistory.createdAt));
}

export async function createEmailHistory(email: InsertEmailHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(emailHistory).values(email);
  return { id: Number(result[0].insertId), ...email };
}

export async function updateEmailStatus(id: number, status: string, sentAt?: Date, errorMessage?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(emailHistory).set({
    status: status as any,
    sentAt,
    errorMessage,
  }).where(eq(emailHistory.id, id));
}


// Document helpers
export async function getApplicationDocuments(applicationId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(documents).where(
    and(eq(documents.applicationId, applicationId), eq(documents.userId, userId))
  ).orderBy(desc(documents.uploadedAt));
}

export async function createDocument(doc: InsertDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(documents).values(doc);
  return { id: Number(result[0].insertId), ...doc };
}

export async function deleteDocument(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(documents).where(and(eq(documents.id, id), eq(documents.userId, userId)));
}

// Calendar Event helpers
export async function getUserCalendarEvents(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(calendarEvents).where(eq(calendarEvents.userId, userId)).orderBy(calendarEvents.eventDate);
}

export async function getUpcomingEvents(userId: number, daysAhead: number = 7) {
  const db = await getDb();
  if (!db) return [];
  
  const now = new Date();
  const future = new Date();
  future.setDate(future.getDate() + daysAhead);
  
  return db.select().from(calendarEvents).where(
    and(
      eq(calendarEvents.userId, userId),
      eq(calendarEvents.completed, false)
    )
  ).orderBy(calendarEvents.eventDate);
}

export async function createCalendarEvent(event: InsertCalendarEvent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(calendarEvents).values(event);
  return { id: Number(result[0].insertId), ...event };
}

export async function updateCalendarEvent(id: number, userId: number, updates: Partial<InsertCalendarEvent>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(calendarEvents).set(updates).where(
    and(eq(calendarEvents.id, id), eq(calendarEvents.userId, userId))
  );
}

export async function deleteCalendarEvent(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(calendarEvents).where(
    and(eq(calendarEvents.id, id), eq(calendarEvents.userId, userId))
  );
}

// Analytics helpers
export async function getApplicationStats(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const userApps = await db.select().from(applications).where(eq(applications.userId, userId));
  const userAgencies = await db.select().from(agencies).where(eq(agencies.userId, userId));
  
  const statsByTier = {
    tier1: { total: 0, applied: 0, interview: 0, offer: 0, rejected: 0 },
    tier2: { total: 0, applied: 0, interview: 0, offer: 0, rejected: 0 },
    tier3: { total: 0, applied: 0, interview: 0, offer: 0, rejected: 0 },
  };
  
  const agencyTierMap = new Map(userAgencies.map(a => [a.id, a.tier]));
  
  for (const app of userApps) {
    const tier = agencyTierMap.get(app.agencyId) || 'tier2';
    statsByTier[tier].total++;
    if (app.status === 'applied' || app.status === 'in_progress') statsByTier[tier].applied++;
    if (app.status === 'interview') statsByTier[tier].interview++;
    if (app.status === 'offer' || app.status === 'accepted') statsByTier[tier].offer++;
    if (app.status === 'rejected') statsByTier[tier].rejected++;
  }
  
  return {
    totalApplications: userApps.length,
    byStatus: {
      not_applied: userApps.filter(a => a.status === 'not_applied').length,
      applied: userApps.filter(a => a.status === 'applied').length,
      in_progress: userApps.filter(a => a.status === 'in_progress').length,
      interview: userApps.filter(a => a.status === 'interview').length,
      offer: userApps.filter(a => a.status === 'offer').length,
      rejected: userApps.filter(a => a.status === 'rejected').length,
      accepted: userApps.filter(a => a.status === 'accepted').length,
    },
    byTier: statsByTier,
  };
}
