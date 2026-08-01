import { LeadRepository, ActivityRepository, FollowUpRepository, TourRepository } from "./repositories";
import type { Lead, ActivityLog, FollowUp, LeadStage } from "../lib/types";

export interface LeadHealthResult {
  score: number;
  rating: "Poor" | "Average" | "Good" | "Excellent";
  color: "destructive" | "warning" | "accent" | "success";
  progress: number;
}

export class LeadService {
  static async calculateHealthScore(lead: Lead): Promise<LeadHealthResult> {
    let score = 0;
    const now = new Date();

    // 1. Recent Interaction (30%)
    const lastUpdate = new Date(lead.updatedAt);
    const diffMs = now.getTime() - lastUpdate.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffDays <= 3) {
      score += 30;
    } else if (diffDays <= 7) {
      score += 15;
    }

    // 2. Status / Stage (20%)
    const stage = lead.stage;
    if (stage === "won") score += 20;
    else if (stage === "negotiation") score += 18;
    else if (stage === "qualified" || stage === "interested") score += 14;
    else if (stage === "contacted") score += 8;
    else if (stage === "new") score += 4;
    // lost = 0

    // 3. Follow-up status (20%)
    const followUps = await FollowUpRepository.findAll();
    const leadFollowUps = followUps.filter((f) => f.leadId === lead.id && !f.done);
    const hasOverdue = leadFollowUps.some((f) => new Date(f.dueAt).getTime() < now.getTime());

    if (leadFollowUps.length > 0) {
      if (hasOverdue) {
        score += 0; // Penalty for overdue
      } else {
        score += 20; // Active scheduled follow up
      }
    } else {
      score += 10; // Neutral, no follow up scheduled
    }

    // 4. Activity Count (20%)
    const activities = await ActivityRepository.findByLeadId(lead.id);
    if (activities.length >= 3) {
      score += 20;
    } else if (activities.length >= 1) {
      score += 10;
    }

    // 5. Last Contacted (10%)
    const recentContacts = activities.filter((a) => {
      const isContact = ["call", "whatsapp", "email", "meeting", "tour_completed"].includes(a.kind);
      const activityTime = new Date(a.ts);
      const isUnder24h = now.getTime() - activityTime.getTime() <= 24 * 60 * 60 * 1000;
      return isContact && isUnder24h;
    });

    if (recentContacts.length > 0) {
      score += 10;
    }

    // Determine rating & color
    let rating: "Poor" | "Average" | "Good" | "Excellent" = "Poor";
    let color: "destructive" | "warning" | "accent" | "success" = "destructive";

    if (score >= 80) {
      rating = "Excellent";
      color = "success";
    } else if (score >= 60) {
      rating = "Good";
      color = "accent";
    } else if (score >= 40) {
      rating = "Average";
      color = "warning";
    }

    return {
      score,
      rating,
      color,
      progress: score,
    };
  }

  static async generateLeadSummary(lead: Lead): Promise<string> {
    const activities = await ActivityRepository.findByLeadId(lead.id);
    const followUps = await FollowUpRepository.findAll();
    const leadFollowUps = followUps.filter((f) => f.leadId === lead.id && !f.done);
    const lastActivity = activities[0]; // Sorted newest first

    const profileText = `${lead.name} is looking for accommodations in ${lead.preferredArea} with a budget of ₹${(lead.budget / 1000).toFixed(0)}k.`;
    
    let lastInteractionText = "No previous interactions logged.";
    if (lastActivity) {
      const days = Math.round((new Date().getTime() - new Date(lastActivity.ts).getTime()) / (1000 * 60 * 60 * 24));
      const timeStr = days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
      
      let verb = "recorded activity";
      if (lastActivity.kind === "call") verb = "a phone call";
      else if (lastActivity.kind === "whatsapp") verb = "a WhatsApp check-in";
      else if (lastActivity.kind === "note") verb = "a meeting note";
      else if (lastActivity.kind === "tour_scheduled") verb = "scheduling a tour";
      else if (lastActivity.kind === "tour_completed") verb = "completing a property tour";

      lastInteractionText = `The last interaction was ${verb} ${timeStr}, where the agent logged: "${lastActivity.text}".`;
    }

    const currentStageText = `Current pipeline stage is ${lead.stage.replace("-", " ")}.`;

    let followUpText = "No follow-up reminder has been scheduled.";
    let actionText = `Recommend contacting ${lead.name} to establish rapport and guide them through the next steps.`;

    if (leadFollowUps.length > 0) {
      const nextFu = leadFollowUps.sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())[0];
      const overdue = new Date(nextFu.dueAt).getTime() < new Date().getTime();
      
      if (overdue) {
        followUpText = `WARNING: An overdue follow-up ("${nextFu.reason}") was scheduled for ${new Date(nextFu.dueAt).toDateString()}.`;
        actionText = `IMMEDIATE ACTION REQUIRED: Contact ${lead.name} to address outstanding follow-up items immediately.`;
      } else {
        followUpText = `An upcoming follow-up is scheduled for ${new Date(nextFu.dueAt).toDateString()} ("${nextFu.reason}").`;
        actionText = `Recommended next action: Follow up as scheduled on ${new Date(nextFu.dueAt).toLocaleDateString()} to ${nextFu.reason}.`;
      }
    } else {
      if (lead.stage === "new" || lead.stage === "contacted") {
        actionText = `Recommend calling ${lead.name} within the next 24 hours to schedule a property tour and confirm availability.`;
      } else if (lead.stage === "interested") {
        actionText = `Recommend coordinating a property visit in ${lead.preferredArea} and logging the tour outcome.`;
      } else if (lead.stage === "qualified") {
        actionText = `Recommend sending a rent agreement quotation sheet to move ${lead.name} to the negotiation stage.`;
      } else if (lead.stage === "negotiation") {
        actionText = `Recommend offering corporate waivers or deposit flexibility to close the booking.`;
      }
    }

    return `${profileText} ${lastInteractionText} ${currentStageText} ${followUpText} ${actionText}`;
  }

  static async getDashboardAnalytics(): Promise<any> {
    const leads = await LeadRepository.findAll();
    const followUps = await FollowUpRepository.findAll();
    const now = new Date();

    const totalLeads = leads.length;
    const activeLeads = leads.filter((l) => l.stage !== "won" && l.stage !== "lost").length;
    const newLeads = leads.filter((l) => l.stage === "new").length;
    const qualifiedLeads = leads.filter((l) => l.stage === "qualified").length;
    const wonLeads = leads.filter((l) => l.stage === "won").length;
    const lostLeads = leads.filter((l) => l.stage === "lost").length;
    const conversionRate = totalLeads ? Math.round((wonLeads / totalLeads) * 100) : 0;

    // Follow ups
    const incompleteFu = followUps.filter((f) => !f.done);
    const overdueFollowUps = incompleteFu.filter((f) => new Date(f.dueAt).getTime() < now.getTime()).length;
    const upcomingFollowUps = incompleteFu.filter((f) => new Date(f.dueAt).getTime() >= now.getTime()).length;

    // Average Health Score
    let totalHealth = 0;
    for (const lead of leads) {
      const health = await this.calculateHealthScore(lead);
      totalHealth += health.score;
    }
    const averageHealth = totalLeads ? Math.round(totalHealth / totalLeads) : 0;

    // Most common lead source
    const sources: Record<string, number> = {};
    leads.forEach((l) => {
      sources[l.source] = (sources[l.source] || 0) + 1;
    });
    let mostCommonSource = "N/A";
    let maxCount = 0;
    Object.entries(sources).forEach(([src, count]) => {
      if (count > maxCount) {
        maxCount = count;
        mostCommonSource = src;
      }
    });

    return {
      totalLeads,
      activeLeads,
      newLeads,
      qualifiedLeads,
      wonLeads,
      lostLeads,
      conversionRate,
      overdueFollowUps,
      upcomingFollowUps,
      averageHealth,
      mostCommonSource,
    };
  }
}
