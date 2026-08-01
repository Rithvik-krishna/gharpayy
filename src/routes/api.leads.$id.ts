import { createFileRoute } from "@tanstack/react-router";
import { LeadController } from "../server/controllers";

export const Route = createFileRoute("/api/leads/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { id } = params;
        const res = await LeadController.getLead(id);
        return new Response(JSON.stringify(res), {
          status: res.success ? 200 : 404,
          headers: { "Content-Type": "application/json" },
        });
      },
      PATCH: async ({ params, request }) => {
        const { id } = params;
        try {
          const body = await request.json();
          const res = await LeadController.updateLead(id, body);
          return new Response(JSON.stringify(res), {
            status: res.success ? 200 : 400,
            headers: { "Content-Type": "application/json" },
          });
        } catch (e) {
          return new Response(
            JSON.stringify({ success: false, error: "Invalid JSON body" }),
            { status: 400, headers: { "Content-Type": "application/json" } }
          );
        }
      },
      DELETE: async ({ params }) => {
        const { id } = params;
        const res = await LeadController.deleteLead(id);
        return new Response(JSON.stringify(res), {
          status: res.success ? 200 : 400,
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});
