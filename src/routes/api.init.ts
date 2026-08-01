import { createFileRoute } from "@tanstack/react-router";
import { readDb } from "../server/db";
import { successResponse, errorResponse } from "../server/response";
import { LeadService } from "../server/services";

export const Route = createFileRoute("/api/init")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const data = await readDb();
          const enrichedLeads = await Promise.all(
            data.leads.map(async (l) => {
              const health = await LeadService.computeHealth(l.id);
              const summary = await LeadService.getSummary(l.id);
              return { ...l, health, summary };
            })
          );
          return new Response(
            JSON.stringify(
              successResponse({
                ...data,
                leads: enrichedLeads,
              })
            ),
            {
              status: 200,
              headers: { "Content-Type": "application/json" },
            }
          );
        } catch (e: any) {
          return new Response(
            JSON.stringify(errorResponse(e.message || "Failed to initialize state")),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            }
          );
        }
      },
    },
  },
});
