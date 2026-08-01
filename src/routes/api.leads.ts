import { createFileRoute } from "@tanstack/react-router";
import { LeadController } from "../server/controllers";

export const Route = createFileRoute("/api/leads")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const search = url.searchParams.get("search") || undefined;
        const stage = url.searchParams.get("stage") || undefined;
        const res = await LeadController.getLeads(search, stage);
        return new Response(JSON.stringify(res), {
          status: res.success ? 200 : 400,
          headers: { "Content-Type": "application/json" },
        });
      },
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const res = await LeadController.createLead(body);
          return new Response(JSON.stringify(res), {
            status: res.success ? 201 : 400,
            headers: { "Content-Type": "application/json" },
          });
        } catch (e) {
          return new Response(
            JSON.stringify({ success: false, error: "Invalid JSON body" }),
            { status: 400, headers: { "Content-Type": "application/json" } }
          );
        }
      },
    },
  },
});
