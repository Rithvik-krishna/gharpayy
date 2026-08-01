import { z } from "zod";
import { LeadRepository, ActivityRepository, FollowUpRepository, TourRepository } from "./repositories";
import { LeadService } from "./services";
import { successResponse, errorResponse } from "./response";
import type { LeadStage, Intent, FollowUpPriority, ActivityKind } from "../lib/types";

// --- Validation Schemas ---
const LeadStageSchema = z.enum(["new", "contacted", "interested", "qualified", "negotiation", "won", "lost"]);
const IntentSchema = z.enum(["hot", "warm", "cold"]);
const PrioritySchema = z.enum(["high", "medium", "low"]);

const CreateLeadSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone must be a valid number"),
  email: z.string().email("Invalid email address").optional().nullable(),
  source: z.string().default("Direct"),
  budget: z.number().positive("Budget must be a positive number"),
  moveInDate: z.string().datetime("Move-in date must be ISO datetime"),
  preferredArea: z.string().min(2, "Area is required"),
  assignedTcmId: z.string().min(2, "Assigned TCM ID is required"),
  stage: LeadStageSchema.default("new"),
  intent: IntentSchema.default("warm"),
  confidence: z.number().min(0).max(100).default(50),
  tags: z.array(z.string()).default([]),
});

const UpdateLeadSchema = CreateLeadSchema.partial();

const CreateActivitySchema = z.object({
  kind: z.enum(["lead_created", "status_changed", "tour_scheduled", "tour_completed", "tour_cancelled", "decision_logged", "post_tour_filled", "follow_up_set", "follow_up_done", "note_added", "message_sent", "call_logged", "escalation", "stale_alert", "call", "meeting", "email", "whatsapp", "note", "status_change"]),
  actor: z.string().min(1, "Actor is required"),
  text: z.string().min(1, "Log message is required"),
  tourId: z.string().optional(),
  propertyId: z.string().optional(),
});

const CreateFollowUpSchema = z.object({
  leadId: z.string().min(1),
  tcmId: z.string().min(1),
  dueAt: z.string().datetime(),
  priority: PrioritySchema,
  reason: z.string().min(1),
});

export class LeadController {
  static async getLeads(queryParams: { q?: string; stage?: string; sortBy?: string }) {
    try {
      const leads = await LeadRepository.findAll(queryParams);
      
      // Compute health score for each lead
      const enrichedLeads = await Promise.all(
        leads.map(async (l) => {
          const health = await LeadService.calculateHealthScore(l);
          return {
            ...l,
            health,
          };
        })
      );

      return successResponse(enrichedLeads);
    } catch (err: any) {
      return errorResponse(err.message || "Failed to retrieve leads");
    }
  }

  static async getLead(id: string) {
    try {
      const lead = await LeadRepository.findById(id);
      if (!lead) {
        return errorResponse(`Lead with ID ${id} not found`, "NOT_FOUND");
      }
      
      const health = await LeadService.calculateHealthScore(lead);
      const summary = await LeadService.generateLeadSummary(lead);

      return successResponse({
        lead,
        health,
        summary,
      });
    } catch (err: any) {
      return errorResponse(err.message || "Failed to retrieve lead details");
    }
  }

  static async createLead(body: any) {
    try {
      const validated = CreateLeadSchema.parse(body);
      const lead = await LeadRepository.create(validated);
      
      // Auto-log creation activity
      await ActivityRepository.create({
        kind: "lead_created",
        actor: "system",
        leadId: lead.id,
        text: `Lead created manually via CRM desk. Stage: ${lead.stage}.`,
      });

      return successResponse(lead, "Lead created successfully");
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        return errorResponse("Validation failed", "VALIDATION_ERROR", err.errors);
      }
      return errorResponse(err.message || "Failed to create lead");
    }
  }

  static async updateLead(id: string, body: any) {
    try {
      const validated = UpdateLeadSchema.parse(body);
      const original = await LeadRepository.findById(id);
      if (!original) {
        return errorResponse(`Lead with ID ${id} not found`, "NOT_FOUND");
      }

      const updated = await LeadRepository.update(id, validated);
      
      // Log activities if critical parameters changed
      if (validated.stage && validated.stage !== original.stage) {
        await ActivityRepository.create({
          kind: "status_changed",
          actor: "system",
          leadId: id,
          text: `Stage transitioned from "${original.stage}" to "${validated.stage}".`,
        });
      }
      
      if (validated.assignedTcmId && validated.assignedTcmId !== original.assignedTcmId) {
        await ActivityRepository.create({
          kind: "note",
          actor: "system",
          leadId: id,
          text: `Lead reassigned from TCM "${original.assignedTcmId}" to "${validated.assignedTcmId}".`,
        });
      }

      return successResponse(updated, "Lead updated successfully");
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        return errorResponse("Validation failed", "VALIDATION_ERROR", err.errors);
      }
      return errorResponse(err.message || "Failed to update lead");
    }
  }

  static async deleteLead(id: string) {
    try {
      const success = await LeadRepository.delete(id);
      if (!success) {
        return errorResponse(`Lead with ID ${id} not found`, "NOT_FOUND");
      }
      return successResponse({ deleted: true }, "Lead deleted successfully");
    } catch (err: any) {
      return errorResponse(err.message || "Failed to delete lead");
    }
  }

  static async getLeadActivities(leadId: string) {
    try {
      const activities = await ActivityRepository.findByLeadId(leadId);
      return successResponse(activities);
    } catch (err: any) {
      return errorResponse(err.message || "Failed to fetch activities");
    }
  }

  static async logActivity(leadId: string, body: any) {
    try {
      const validated = CreateActivitySchema.parse(body);
      const activity = await ActivityRepository.create({
        ...validated,
        leadId,
      });

      // Update lead updatedAt timestamp
      await LeadRepository.update(leadId, {});

      return successResponse(activity, "Activity logged successfully");
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        return errorResponse("Validation failed", "VALIDATION_ERROR", err.errors);
      }
      return errorResponse(err.message || "Failed to log activity");
    }
  }
}

export class FollowUpController {
  static async getFollowUps(filter?: "all" | "overdue" | "upcoming" | "today") {
    try {
      const all = await FollowUpRepository.findAll();
      const now = new Date().getTime();
      let filtered = all;

      if (filter === "overdue") {
        filtered = all.filter((f) => !f.done && new Date(f.dueAt).getTime() < now);
      } else if (filter === "today") {
        const todayStr = new Date().toDateString();
        filtered = all.filter((f) => !f.done && new Date(f.dueAt).toDateString() === todayStr);
      } else if (filter === "upcoming") {
        filtered = all.filter((f) => !f.done && new Date(f.dueAt).getTime() >= now);
      }

      return successResponse(filtered);
    } catch (err: any) {
      return errorResponse(err.message || "Failed to retrieve follow-ups");
    }
  }

  static async createFollowUp(body: any) {
    try {
      const validated = CreateFollowUpSchema.parse(body);
      const followUp = await FollowUpRepository.create(validated);
      
      // Auto-log activity on lead
      await ActivityRepository.create({
        kind: "follow_up_set",
        actor: validated.tcmId,
        leadId: validated.leadId,
        text: `Follow-up scheduled: "${validated.reason}" for ${new Date(validated.dueAt).toLocaleString()}`,
      });

      // Update lead next follow up timestamp
      await LeadRepository.update(validated.leadId, { nextFollowUpAt: validated.dueAt });

      return successResponse(followUp, "Follow-up created successfully");
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        return errorResponse("Validation failed", "VALIDATION_ERROR", err.errors);
      }
      return errorResponse(err.message || "Failed to create follow-up");
    }
  }

  static async completeFollowUp(id: string) {
    try {
      const original = await FollowUpRepository.findById(id);
      if (!original) {
        return errorResponse(`Follow-up with ID ${id} not found`, "NOT_FOUND");
      }

      const updated = await FollowUpRepository.update(id, { done: true });
      
      // Auto-log activity
      await ActivityRepository.create({
        kind: "follow_up_done",
        actor: "system",
        leadId: original.leadId,
        text: `Completed scheduled follow-up: "${original.reason}"`,
      });

      // Recalculate lead's next follow up date from database
      const allFollowUps = await FollowUpRepository.findAll();
      const active = allFollowUps
        .filter((f) => f.leadId === original.leadId && !f.done)
        .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());

      await LeadRepository.update(original.leadId, {
        nextFollowUpAt: active.length > 0 ? active[0].dueAt : null,
      });

      return successResponse(updated, "Follow-up marked completed");
    } catch (err: any) {
      return errorResponse(err.message || "Failed to complete follow-up");
    }
  }
}

export class AnalyticsController {
  static async getStats() {
    try {
      const stats = await LeadService.getDashboardAnalytics();
      return successResponse(stats);
    } catch (err: any) {
      return errorResponse(err.message || "Failed to fetch analytics stats");
    }
  }
}
