import type { Lead, ActivityLog, FollowUp, Tour, Property } from "../lib/types";

// Seeded Properties (from mock-data or pg source)
export const SEED_PROPERTIES: Property[] = [
  { id: "p-1", name: "Gharpayy Koramangala Executive", area: "Koramangala", totalBeds: 24, vacantBeds: 6, daysSinceLastBooking: 4, pricePerBed: 14000 },
  { id: "p-2", name: "Gharpayy Indiranagar Premium", area: "Indiranagar", totalBeds: 18, vacantBeds: 9, daysSinceLastBooking: 11, pricePerBed: 12500 },
  { id: "p-3", name: "Gharpayy HSR Layout Suites", area: "HSR Layout", totalBeds: 12, vacantBeds: 2, daysSinceLastBooking: 1, pricePerBed: 11000 },
  { id: "p-4", name: "Gharpayy Whitefield Techhub", area: "Whitefield", totalBeds: 32, vacantBeds: 14, daysSinceLastBooking: 18, pricePerBed: 10500 },
  { id: "p-5", name: "Gharpayy BTM Residency", area: "BTM", totalBeds: 16, vacantBeds: 1, daysSinceLastBooking: 0, pricePerBed: 13000 },
];

const now = new Date();
const iso = (d: Date) => d.toISOString();
const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const addHours = (d: Date, n: number) => {
  const x = new Date(d);
  x.setHours(x.getHours() + n);
  return x;
};

// Generates 30 realistic leads
export function getSeedLeads(): Lead[] {
  const leadData: Omit<Lead, "createdAt" | "updatedAt">[] = [
    {
      id: "l-1", name: "Karthik Raghavan", phone: "+91 98450 12345", source: "Instagram",
      budget: 14000, moveInDate: iso(addDays(now, 3)), preferredArea: "Koramangala",
      assignedTcmId: "tcm-1", stage: "interested", intent: "hot", confidence: 85,
      tags: ["budget-match", "ready-to-visit"], nextFollowUpAt: iso(addHours(now, 6)), responseSpeedMins: 3
    },
    {
      id: "l-2", name: "Ananya Gowda", phone: "+91 91234 55310", source: "Justdial",
      budget: 11000, moveInDate: iso(addDays(now, 7)), preferredArea: "Indiranagar",
      assignedTcmId: "tcm-2", stage: "negotiation", intent: "warm", confidence: 62,
      tags: ["price-negotiation"], nextFollowUpAt: iso(addDays(now, 1)), responseSpeedMins: 8
    },
    {
      id: "l-3", name: "Vikram Sharma", phone: "+91 99881 88112", source: "Referral",
      budget: 9000, moveInDate: iso(addDays(now, 14)), preferredArea: "HSR Layout",
      assignedTcmId: "tcm-3", stage: "contacted", intent: "cold", confidence: 38,
      tags: ["budget-low"], nextFollowUpAt: iso(addDays(now, -1)), responseSpeedMins: 22
    },
    {
      id: "l-4", name: "Neha Patil", phone: "+91 86187 28677", source: "Google",
      budget: 16000, moveInDate: iso(addDays(now, 2)), preferredArea: "Whitefield",
      assignedTcmId: "tcm-4", stage: "won", intent: "hot", confidence: 100,
      tags: ["corporate", "immediate"], nextFollowUpAt: null, responseSpeedMins: 2
    },
    {
      id: "l-5", name: "Mohit Jain", phone: "+91 97412 99021", source: "Instagram",
      budget: 13500, moveInDate: iso(addDays(now, 5)), preferredArea: "Koramangala",
      assignedTcmId: "tcm-1", stage: "qualified", intent: "hot", confidence: 79,
      tags: ["second-tour"], nextFollowUpAt: iso(addHours(now, 12)), responseSpeedMins: 4
    },
    {
      id: "l-6", name: "Riya Deshmukh", phone: "+91 93415 31415", source: "Housing.com",
      budget: 13500, moveInDate: iso(addDays(now, 2)), preferredArea: "Indiranagar",
      assignedTcmId: "tcm-2", stage: "qualified", intent: "hot", confidence: 78,
      tags: ["parents-involved"], nextFollowUpAt: null, responseSpeedMins: 5
    },
    {
      id: "l-7", name: "Arjun Kulkarni", phone: "+91 98860 70011", source: "Google",
      budget: 12000, moveInDate: iso(addDays(now, 10)), preferredArea: "BTM",
      assignedTcmId: "tcm-3", stage: "new", intent: "warm", confidence: 48,
      tags: [], nextFollowUpAt: iso(addHours(now, 2)), responseSpeedMins: 14
    },
    {
      id: "l-8", name: "Divya Nair", phone: "+91 95352 22334", source: "Referral",
      budget: 15000, moveInDate: iso(addDays(now, 4)), preferredArea: "Koramangala",
      assignedTcmId: "tcm-1", stage: "qualified", intent: "hot", confidence: 82,
      tags: ["location-mismatch"], nextFollowUpAt: iso(addDays(now, 1)), responseSpeedMins: 4
    },
    {
      id: "l-9", name: "Sanjay Prasad", phone: "+91 99000 41001", source: "Referral",
      budget: 14500, moveInDate: iso(addDays(now, 2)), preferredArea: "Koramangala",
      assignedTcmId: "tcm-1", stage: "negotiation", intent: "hot", confidence: 88,
      tags: ["decision-this-week"], nextFollowUpAt: iso(addHours(now, 4)), responseSpeedMins: 2
    },
    {
      id: "l-10", name: "Nitya Krishnan", phone: "+91 98440 71200", source: "Google",
      budget: 13800, moveInDate: iso(addDays(now, 6)), preferredArea: "Koramangala",
      assignedTcmId: "tcm-1", stage: "qualified", intent: "warm", confidence: 71,
      tags: ["second-tour-needed"], nextFollowUpAt: iso(addHours(now, 8)), responseSpeedMins: 5
    },
    {
      id: "l-11", name: "Aakash Bansal", phone: "+91 96110 11008", source: "Instagram",
      budget: 15500, moveInDate: iso(addDays(now, 1)), preferredArea: "Koramangala",
      assignedTcmId: "tcm-1", stage: "negotiation", intent: "hot", confidence: 92,
      tags: ["urgent", "ready-to-pay"], nextFollowUpAt: iso(addHours(now, 1)), responseSpeedMins: 1
    },
    {
      id: "l-12", name: "Tanya Mishra", phone: "+91 90111 70333", source: "Justdial",
      budget: 12000, moveInDate: iso(addDays(now, 9)), preferredArea: "Indiranagar",
      assignedTcmId: "tcm-2", stage: "qualified", intent: "warm", confidence: 58,
      tags: ["second-thought"], nextFollowUpAt: iso(addDays(now, -2)), responseSpeedMins: 9
    },
    {
      id: "l-13", name: "Rahul Verma", phone: "+91 94801 18825", source: "Google",
      budget: 12500, moveInDate: iso(addDays(now, 12)), preferredArea: "Indiranagar",
      assignedTcmId: "tcm-2", stage: "contacted", intent: "warm", confidence: 51,
      tags: ["needs-tour-2"], nextFollowUpAt: iso(addHours(now, 18)), responseSpeedMins: 11
    },
    {
      id: "l-14", name: "Pranav Sundaram", phone: "+91 92414 44477", source: "Housing.com",
      budget: 11500, moveInDate: iso(addDays(now, 15)), preferredArea: "Indiranagar",
      assignedTcmId: "tcm-2", stage: "qualified", intent: "warm", confidence: 64,
      tags: ["soft-yes"], nextFollowUpAt: iso(addDays(now, 2)), responseSpeedMins: 6
    },
    {
      id: "l-15", name: "Devika Rao", phone: "+91 99013 33221", source: "Referral",
      budget: 13000, moveInDate: iso(addDays(now, 6)), preferredArea: "Indiranagar",
      assignedTcmId: "tcm-2", stage: "negotiation", intent: "warm", confidence: 67,
      tags: ["roommate-pending"], nextFollowUpAt: iso(addHours(now, 5)), responseSpeedMins: 7
    },
    {
      id: "l-16", name: "Suresh Pillai", phone: "+91 98451 98765", source: "Instagram",
      budget: 15000, moveInDate: iso(addDays(now, 11)), preferredArea: "Bellandur",
      assignedTcmId: "tcm-3", stage: "new", intent: "warm", confidence: 54,
      tags: ["single-occupancy"], nextFollowUpAt: iso(addDays(now, 1)), responseSpeedMins: 6
    },
    {
      id: "l-17", name: "Pooja Reddy", phone: "+91 91080 54321", source: "Google",
      budget: 18000, moveInDate: iso(addDays(now, 5)), preferredArea: "Bellandur",
      assignedTcmId: "tcm-3", stage: "interested", intent: "hot", confidence: 80,
      tags: ["amenity-match", "ready-to-book"], nextFollowUpAt: iso(addHours(now, 2)), responseSpeedMins: 2
    },
    {
      id: "l-18", name: "Rohan Das", phone: "+91 99160 11223", source: "Housing.com",
      budget: 12000, moveInDate: iso(addDays(now, 8)), preferredArea: "Bellandur",
      assignedTcmId: "tcm-3", stage: "contacted", intent: "warm", confidence: 47,
      tags: ["distance-issue"], nextFollowUpAt: iso(addDays(now, 2)), responseSpeedMins: 13
    },
    {
      id: "l-19", name: "Aditi Rao", phone: "+91 80950 99887", source: "Direct Walk-in",
      budget: 20000, moveInDate: iso(addDays(now, 1)), preferredArea: "HSR Layout",
      assignedTcmId: "tcm-1", stage: "negotiation", intent: "hot", confidence: 90,
      tags: ["high-budget", "immediate-movein"], nextFollowUpAt: iso(addHours(now, 3)), responseSpeedMins: 1
    },
    {
      id: "l-20", name: "Girish Murthy", phone: "+91 94480 33445", source: "Instagram",
      budget: 11000, moveInDate: iso(addDays(now, 6)), preferredArea: "HSR Layout",
      assignedTcmId: "tcm-1", stage: "lost", intent: "cold", confidence: 15,
      tags: ["price-rejected"], nextFollowUpAt: null, responseSpeedMins: 10
    },
    {
      id: "l-21", name: "Deepak Chawla", phone: "+91 97311 22334", source: "Google",
      budget: 13000, moveInDate: iso(addDays(now, 4)), preferredArea: "HSR Layout",
      assignedTcmId: "tcm-1", stage: "interested", intent: "hot", confidence: 83,
      tags: ["near-office"], nextFollowUpAt: iso(addHours(now, 5)), responseSpeedMins: 3
    },
    {
      id: "l-22", name: "Shruti Hegde", phone: "+91 99020 98765", source: "Referral",
      budget: 14000, moveInDate: iso(addDays(now, 9)), preferredArea: "Whitefield",
      assignedTcmId: "tcm-4", stage: "interested", intent: "warm", confidence: 72,
      tags: ["shared-flat"], nextFollowUpAt: iso(addDays(now, 1)), responseSpeedMins: 5
    },
    {
      id: "l-23", name: "Manish Gupta", phone: "+91 81230 45678", source: "Housing.com",
      budget: 10500, moveInDate: iso(addDays(now, 12)), preferredArea: "Whitefield",
      assignedTcmId: "tcm-4", stage: "contacted", intent: "cold", confidence: 35,
      tags: ["commute-check"], nextFollowUpAt: iso(addDays(now, 3)), responseSpeedMins: 18
    },
    {
      id: "l-24", name: "Kunal Kapoor", phone: "+91 98800 12340", source: "Google",
      budget: 17000, moveInDate: iso(addDays(now, 3)), preferredArea: "Whitefield",
      assignedTcmId: "tcm-4", stage: "negotiation", intent: "hot", confidence: 89,
      tags: ["ready-to-close"], nextFollowUpAt: iso(addHours(now, 2)), responseSpeedMins: 2
    },
    {
      id: "l-25", name: "Preeti Singh", phone: "+91 96200 87654", source: "Instagram",
      budget: 12500, moveInDate: iso(addDays(now, 7)), preferredArea: "BTM",
      assignedTcmId: "tcm-5", stage: "interested", intent: "warm", confidence: 68,
      tags: ["student"], nextFollowUpAt: iso(addDays(now, 1)), responseSpeedMins: 4
    },
    {
      id: "l-26", name: "Abhishek Pandey", phone: "+91 97400 11223", source: "Justdial",
      budget: 11000, moveInDate: iso(addDays(now, 15)), preferredArea: "BTM",
      assignedTcmId: "tcm-5", stage: "new", intent: "warm", confidence: 45,
      tags: [], nextFollowUpAt: iso(addDays(now, 2)), responseSpeedMins: 12
    },
    {
      id: "l-27", name: "Shweta Joshi", phone: "+91 99160 99887", source: "Google",
      budget: 13000, moveInDate: iso(addDays(now, 3)), preferredArea: "BTM",
      assignedTcmId: "tcm-5", stage: "qualified", intent: "hot", confidence: 81,
      tags: ["location-match"], nextFollowUpAt: iso(addHours(now, 6)), responseSpeedMins: 3
    },
    {
      id: "l-28", name: "Karan Johar", phone: "+91 98452 44332", source: "Referral",
      budget: 15000, moveInDate: iso(addDays(now, 10)), preferredArea: "Koramangala",
      assignedTcmId: "tcm-1", stage: "lost", intent: "cold", confidence: 10,
      tags: ["rent-too-high"], nextFollowUpAt: null, responseSpeedMins: 25
    },
    {
      id: "l-29", name: "Nisha Sen", phone: "+91 91230 99881", source: "Instagram",
      budget: 12000, moveInDate: iso(addDays(now, 4)), preferredArea: "HSR Layout",
      assignedTcmId: "tcm-3", stage: "won", intent: "hot", confidence: 100,
      tags: ["closed-today"], nextFollowUpAt: null, responseSpeedMins: 3
    },
    {
      id: "l-30", name: "Tarun Gill", phone: "+91 80950 11223", source: "Housing.com",
      budget: 16000, moveInDate: iso(addDays(now, 5)), preferredArea: "Bellandur",
      assignedTcmId: "tcm-3", stage: "interested", intent: "hot", confidence: 82,
      tags: ["verified-lead"], nextFollowUpAt: iso(addHours(now, 4)), responseSpeedMins: 2
    }
  ];

  return leadData.map(l => ({
    ...l,
    createdAt: iso(addDays(now, -5)),
    updatedAt: iso(addDays(now, -1))
  })) as Lead[];
}

export function getSeedActivities(): ActivityLog[] {
  const list: ActivityLog[] = [];
  const leads = getSeedLeads();

  leads.forEach((l, idx) => {
    // Lead Creation Activity
    list.push({
      id: `act-init-${l.id}`,
      ts: iso(addDays(now, -5)),
      kind: "lead_created",
      actor: "system",
      leadId: l.id,
      text: `Lead created via ${l.source}`
    });

    // First Response call activity
    list.push({
      id: `act-call-${l.id}`,
      ts: iso(addDays(now, -5)),
      kind: "call",
      actor: l.assignedTcmId,
      leadId: l.id,
      text: `First call connected. Duration 4m 12s. Validated area: ${l.preferredArea}. Budget verified: ₹${l.budget}.`
    });

    // Custom activities based on stages
    if (l.stage === "interested" || l.stage === "qualified" || l.stage === "negotiation" || l.stage === "won") {
      list.push({
        id: `act-tour-sch-${l.id}`,
        ts: iso(addDays(now, -3)),
        kind: "tour_scheduled",
        actor: l.assignedTcmId,
        leadId: l.id,
        text: `Scheduled tour for ${l.preferredArea} properties`
      });
    }

    if (l.stage === "qualified" || l.stage === "negotiation" || l.stage === "won") {
      list.push({
        id: `act-tour-comp-${l.id}`,
        ts: iso(addDays(now, -2)),
        kind: "tour_completed",
        actor: l.assignedTcmId,
        leadId: l.id,
        text: `Tour completed at Koramangala Executive. Client liked the room layout.`
      });
      list.push({
        id: `act-note-${l.id}`,
        ts: iso(addDays(now, -2)),
        kind: "note",
        actor: l.assignedTcmId,
        leadId: l.id,
        text: `Client requested draft quotation. Checking room availability.`
      });
    }

    if (l.stage === "negotiation") {
      list.push({
        id: `act-nego-${l.id}`,
        ts: iso(addDays(now, -1)),
        kind: "whatsapp",
        actor: l.assignedTcmId,
        leadId: l.id,
        text: `Sent deposit structure details over WhatsApp. Awaiting confirmation.`
      });
    }

    if (l.stage === "won") {
      list.push({
        id: `act-won-${l.id}`,
        ts: iso(addDays(now, -1)),
        kind: "status_changed",
        actor: l.assignedTcmId,
        leadId: l.id,
        text: `Token payment of ₹${l.budget} received. Booking closed successfully.`
      });
    }

    if (l.stage === "lost") {
      list.push({
        id: `act-lost-${l.id}`,
        ts: iso(addDays(now, -1)),
        kind: "status_changed",
        actor: l.assignedTcmId,
        leadId: l.id,
        text: `Lead marked lost. Reason: Prefers different zone outside coverage.`
      });
    }
  });

  return list;
}

export function getSeedFollowUps(): FollowUp[] {
  const list: FollowUp[] = [];
  const leads = getSeedLeads();

  leads.forEach((l, idx) => {
    if (l.nextFollowUpAt) {
      list.push({
        id: `fu-${l.id}`,
        leadId: l.id,
        tcmId: l.assignedTcmId,
        dueAt: l.nextFollowUpAt,
        priority: idx % 3 === 0 ? "high" : idx % 3 === 1 ? "medium" : "low",
        reason: l.stage === "interested" ? "Confirm visit timing" : l.stage === "negotiation" ? "Discuss discount options" : "General check-in",
        done: false
      });
    }
  });

  return list;
}

export function getSeedTours(): Tour[] {
  const list: Tour[] = [];
  const leads = getSeedLeads();

  leads.forEach((l) => {
    if (l.stage === "interested" || l.stage === "qualified" || l.stage === "negotiation" || l.stage === "won") {
      list.push({
        id: `tour-${l.id}`,
        leadId: l.id,
        propertyId: "p-1",
        tcmId: l.assignedTcmId,
        scheduledAt: iso(addDays(now, -2)),
        status: l.stage === "interested" ? "scheduled" : "completed",
        decision: l.stage === "won" ? "booked" : l.stage === "lost" ? "dropped" : null,
        postTour: {
          outcome: l.stage === "won" ? "booked" : null,
          confidence: l.confidence,
          objection: null,
          objectionNote: "",
          expectedDecisionAt: null,
          nextFollowUpAt: l.nextFollowUpAt,
          filledAt: l.stage === "interested" ? null : iso(addDays(now, -2))
        },
        createdAt: iso(addDays(now, -3)),
        updatedAt: iso(addDays(now, -2))
      });
    }
  });

  return list;
}
