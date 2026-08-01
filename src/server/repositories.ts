import { readDb, writeDb, DbSchema } from "./db";
import type { Lead, ActivityLog, FollowUp, Tour, Property } from "../lib/types";

export class LeadRepository {
  static async findAll(filters?: { q?: string; stage?: string; sortBy?: string }): Promise<Lead[]> {
    const db = await readDb();
    let leads = [...db.leads];

    // Filter by stage
    if (filters?.stage && filters.stage !== "all") {
      leads = leads.filter((l) => l.stage === filters.stage);
    }

    // Filter by search query (name, phone, email, source, preferredArea, budget, notes/tags)
    if (filters?.q) {
      const q = filters.q.trim().toLowerCase();
      leads = leads.filter((l) => {
        const nameMatch = l.name?.toLowerCase().includes(q);
        const phoneMatch = l.phone?.includes(q);
        const emailMatch = l.email?.toLowerCase().includes(q);
        const sourceMatch = l.source?.toLowerCase().includes(q);
        const areaMatch = l.preferredArea?.toLowerCase().includes(q);
        const budgetMatch = String(l.budget).includes(q);
        const tagsMatch = l.tags?.some((t: string) => t.toLowerCase().includes(q));
        
        // Find notes / activities matching query
        const notesMatch = db.activities
          .filter((a) => a.leadId === l.id && a.kind === "note")
          .some((a) => a.text?.toLowerCase().includes(q));

        return (
          nameMatch ||
          phoneMatch ||
          emailMatch ||
          sourceMatch ||
          areaMatch ||
          budgetMatch ||
          tagsMatch ||
          notesMatch
        );
      });
    }

    // Sort leads
    if (filters?.sortBy) {
      if (filters.sortBy === "confidence") {
        leads.sort((a, b) => b.confidence - a.confidence);
      } else if (filters.sortBy === "moveIn") {
        leads.sort((a, b) => +new Date(a.moveInDate) - +new Date(b.moveInDate));
      } else if (filters.sortBy === "updated") {
        leads.sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
      }
    }

    return leads;
  }

  static async findById(id: string): Promise<Lead | null> {
    const db = await readDb();
    const lead = db.leads.find((l) => l.id === id);
    return lead ? { ...lead } : null;
  }

  static async create(leadData: Omit<Lead, "id" | "createdAt" | "updatedAt">): Promise<Lead> {
    const db = await readDb();
    const newLead: Lead = {
      ...leadData,
      id: `l-${Math.random().toString(36).slice(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.leads.push(newLead);
    await writeDb(db);
    return newLead;
  }

  static async update(id: string, updateData: Partial<Lead>): Promise<Lead | null> {
    const db = await readDb();
    const idx = db.leads.findIndex((l) => l.id === id);
    if (idx === -1) return null;

    db.leads[idx] = {
      ...db.leads[idx],
      ...updateData,
      updatedAt: new Date().toISOString(),
    };
    
    await writeDb(db);
    return db.leads[idx];
  }

  static async delete(id: string): Promise<boolean> {
    const db = await readDb();
    const initialLen = db.leads.length;
    db.leads = db.leads.filter((l) => l.id !== id);
    
    // Clean up associated activities and follow-ups
    db.activities = db.activities.filter((a) => a.leadId !== id);
    db.followUps = db.followUps.filter((f) => f.leadId !== id);
    db.tours = db.tours.filter((t) => t.leadId !== id);

    await writeDb(db);
    return db.leads.length < initialLen;
  }
}

export class ActivityRepository {
  static async findByLeadId(leadId: string): Promise<ActivityLog[]> {
    const db = await readDb();
    return db.activities
      .filter((a) => a.leadId === leadId)
      .sort((a, b) => +new Date(b.ts) - +new Date(a.ts)); // Newest first
  }

  static async findAll(): Promise<ActivityLog[]> {
    const db = await readDb();
    return db.activities.sort((a, b) => +new Date(b.ts) - +new Date(a.ts));
  }

  static async create(activityData: Omit<ActivityLog, "id" | "ts">): Promise<ActivityLog> {
    const db = await readDb();
    const newActivity: ActivityLog = {
      ...activityData,
      id: `act-${Math.random().toString(36).slice(2, 9)}`,
      ts: new Date().toISOString(),
    };
    db.activities.push(newActivity);
    await writeDb(db);
    return newActivity;
  }
}

export class FollowUpRepository {
  static async findAll(): Promise<FollowUp[]> {
    const db = await readDb();
    return [...db.followUps];
  }

  static async findById(id: string): Promise<FollowUp | null> {
    const db = await readDb();
    const followUp = db.followUps.find((f) => f.id === id);
    return followUp ? { ...followUp } : null;
  }

  static async create(followUpData: Omit<FollowUp, "id" | "done">): Promise<FollowUp> {
    const db = await readDb();
    const newFollowUp: FollowUp = {
      ...followUpData,
      id: `fu-${Math.random().toString(36).slice(2, 9)}`,
      done: false,
    };
    db.followUps.push(newFollowUp);
    await writeDb(db);
    return newFollowUp;
  }

  static async update(id: string, updateData: Partial<FollowUp>): Promise<FollowUp | null> {
    const db = await readDb();
    const idx = db.followUps.findIndex((f) => f.id === id);
    if (idx === -1) return null;

    db.followUps[idx] = {
      ...db.followUps[idx],
      ...updateData,
    };

    await writeDb(db);
    return db.followUps[idx];
  }
}

export class TourRepository {
  static async findAll(): Promise<Tour[]> {
    const db = await readDb();
    return [...db.tours];
  }

  static async findByLeadId(leadId: string): Promise<Tour[]> {
    const db = await readDb();
    return db.tours.filter((t) => t.leadId === leadId);
  }

  static async create(tourData: Omit<Tour, "id" | "createdAt" | "updatedAt">): Promise<Tour> {
    const db = await readDb();
    const newTour: Tour = {
      ...tourData,
      id: `t-${Math.random().toString(36).slice(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.tours.push(newTour);
    await writeDb(db);
    return newTour;
  }

  static async update(id: string, updateData: Partial<Tour>): Promise<Tour | null> {
    const db = await readDb();
    const idx = db.tours.findIndex((t) => t.id === id);
    if (idx === -1) return null;

    db.tours[idx] = {
      ...db.tours[idx],
      ...updateData,
      updatedAt: new Date().toISOString(),
    };

    await writeDb(db);
    return db.tours[idx];
  }
}

export class PropertyRepository {
  static async findAll(): Promise<Property[]> {
    const db = await readDb();
    return [...db.properties];
  }
}
