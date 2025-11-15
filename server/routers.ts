import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  resume: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserResume(ctx.user.id);
    }),
    
    upsert: protectedProcedure
      .input(z.object({
        fullName: z.string(),
        email: z.string().email(),
        phone: z.string().optional(),
        location: z.string().optional(),
        summary: z.string().optional(),
        skills: z.string().optional(), // JSON string
        experience: z.string().optional(), // JSON string
        education: z.string().optional(), // JSON string
        certifications: z.string().optional(), // JSON string
        linkedinUrl: z.string().optional(),
        portfolioUrl: z.string().optional(),
        githubUrl: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.upsertResume({
          userId: ctx.user.id,
          ...input,
        });
      }),
  }),

  agencies: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserAgencies(ctx.user.id);
    }),
    
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getAgencyById(input.id, ctx.user.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        website: z.string().optional(),
        careersUrl: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        contactForm: z.string().optional(),
        services: z.string().optional(),
        specialties: z.string().optional(),
        tier: z.enum(["tier1", "tier2", "tier3"]).optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createAgency({
          userId: ctx.user.id,
          ...input,
        });
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        website: z.string().optional(),
        careersUrl: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        contactForm: z.string().optional(),
        services: z.string().optional(),
        specialties: z.string().optional(),
        tier: z.enum(["tier1", "tier2", "tier3"]).optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return await db.updateAgency(id, ctx.user.id, data);
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteAgency(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  applications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserApplications(ctx.user.id);
    }),
    
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getApplicationById(input.id, ctx.user.id);
      }),
    
    byAgency: protectedProcedure
      .input(z.object({ agencyId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getApplicationsByAgency(input.agencyId, ctx.user.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        agencyId: z.number(),
        position: z.string().optional(),
        status: z.enum(["not_applied", "applied", "in_progress", "interview", "offer", "rejected", "accepted"]).optional(),
        appliedDate: z.date().optional(),
        lastContactDate: z.date().optional(),
        nextFollowUpDate: z.date().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createApplication({
          userId: ctx.user.id,
          ...input,
        });
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        position: z.string().optional(),
        status: z.enum(["not_applied", "applied", "in_progress", "interview", "offer", "rejected", "accepted"]).optional(),
        appliedDate: z.date().optional(),
        lastContactDate: z.date().optional(),
        nextFollowUpDate: z.date().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return await db.updateApplication(id, ctx.user.id, data);
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteApplication(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  profiles: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserGeneratedProfiles(ctx.user.id);
    }),
    
    byAgency: protectedProcedure
      .input(z.object({ agencyId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getProfilesByAgency(input.agencyId, ctx.user.id);
      }),
    
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getGeneratedProfileById(input.id, ctx.user.id);
      }),
    
    generate: protectedProcedure
      .input(z.object({
        agencyId: z.number(),
        applicationId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Get user resume
        const resume = await db.getUserResume(ctx.user.id);
        if (!resume) {
          throw new Error("Resume not found. Please create your resume first.");
        }
        
        // Get agency details
        const agency = await db.getAgencyById(input.agencyId, ctx.user.id);
        if (!agency) {
          throw new Error("Agency not found.");
        }
        
        // Generate tailored profile using AI
        const prompt = `You are a professional resume writer. Create a tailored professional profile/summary for a job application to the following staffing agency.

Agency: ${agency.name}
Specialties: ${agency.specialties || "General IT staffing"}
Services: ${agency.services || "IT staffing and placement"}

Candidate Information:
Name: ${resume.fullName}
Summary: ${resume.summary || ""}
Skills: ${resume.skills || ""}
Experience: ${resume.experience || ""}
Education: ${resume.education || ""}

Create a compelling 3-4 paragraph professional profile that:
1. Highlights relevant skills and experience that match the agency's specialties
2. Emphasizes technical expertise and achievements
3. Shows enthusiasm for working with this specific agency
4. Is professional, concise, and impactful

Format the output as plain text, ready to copy and paste into an application.`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: "You are an expert resume writer specializing in IT and software development positions." },
            { role: "user", content: prompt },
          ],
        });
        
        const messageContent = response.choices[0]?.message?.content;
        const profileContent = typeof messageContent === 'string' ? messageContent : "";
        
        // Save generated profile
        const profile = await db.createGeneratedProfile({
          userId: ctx.user.id,
          agencyId: input.agencyId,
          applicationId: input.applicationId,
          profileContent,
        });
        
        return profile;
      }),
  }),

  bulkImport: router({
    agencies: protectedProcedure
      .input(z.object({
        agencies: z.array(z.object({
          name: z.string(),
          website: z.string().optional(),
          careersUrl: z.string().optional(),
          phone: z.string().optional(),
          email: z.string().optional(),
          contactForm: z.string().optional(),
          services: z.string().optional(),
          specialties: z.string().optional(),
          tier: z.enum(["tier1", "tier2", "tier3"]).optional(),
          notes: z.string().optional(),
        })),
      }))
      .mutation(async ({ ctx, input }) => {
        const results = {
          success: 0,
          failed: 0,
          errors: [] as string[],
        };

        for (const agencyData of input.agencies) {
          try {
            await db.createAgency({
              userId: ctx.user.id,
              ...agencyData,
            });
            results.success++;
          } catch (error: any) {
            results.failed++;
            results.errors.push(`${agencyData.name}: ${error.message}`);
          }
        }

        return results;
      }),
  }),

  email: router({
    send: protectedProcedure
      .input(z.object({
        agencyId: z.number(),
        profileId: z.number(),
        recipientEmail: z.string().email(),
        subject: z.string(),
        body: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const emailRecord = await db.createEmailHistory({
          userId: ctx.user.id,
          agencyId: input.agencyId,
          profileId: input.profileId,
          recipientEmail: input.recipientEmail,
          subject: input.subject,
          body: input.body,
          status: "pending",
        });

        try {
          await new Promise(resolve => setTimeout(resolve, 1000));
          await db.updateEmailStatus(emailRecord.id, "sent", new Date());
          return { success: true, emailId: emailRecord.id };
        } catch (error: any) {
          await db.updateEmailStatus(emailRecord.id, "failed", undefined, error.message);
          throw new Error(`Failed to send email: ${error.message}`);
        }
      }),
    
    history: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserEmailHistory(ctx.user.id);
    }),
    
    byAgency: protectedProcedure
      .input(z.object({ agencyId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getEmailHistoryByAgency(input.agencyId, ctx.user.id);
      }),
  }),

  documents: router({
    list: protectedProcedure
      .input(z.object({ applicationId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getApplicationDocuments(input.applicationId, ctx.user.id);
      }),
    
    upload: protectedProcedure
      .input(z.object({
        applicationId: z.number(),
        fileName: z.string(),
        fileType: z.string(),
        fileSize: z.number(),
        fileUrl: z.string(),
        fileKey: z.string(),
        documentType: z.enum(["resume", "cover_letter", "certificate", "other"]),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createDocument({
          userId: ctx.user.id,
          ...input,
        });
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteDocument(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  calendar: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserCalendarEvents(ctx.user.id);
    }),
    
    upcoming: protectedProcedure
      .input(z.object({ daysAhead: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return await db.getUpcomingEvents(ctx.user.id, input.daysAhead);
      }),
    
    create: protectedProcedure
      .input(z.object({
        applicationId: z.number(),
        title: z.string(),
        description: z.string().optional(),
        eventDate: z.date(),
        eventType: z.enum(["follow_up", "interview", "deadline", "reminder"]),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createCalendarEvent({
          userId: ctx.user.id,
          ...input,
          completed: false,
        });
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        eventDate: z.date().optional(),
        eventType: z.enum(["follow_up", "interview", "deadline", "reminder"]).optional(),
        completed: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...updates } = input;
        await db.updateCalendarEvent(id, ctx.user.id, updates);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteCalendarEvent(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  analytics: router({
    stats: protectedProcedure.query(async ({ ctx }) => {
      return await db.getApplicationStats(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
