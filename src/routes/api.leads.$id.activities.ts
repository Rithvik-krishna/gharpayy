import { createFileRoute } from "@tanstack/react-router";
import { LeadController } from "../server/controllers";

export const Route = createFileRoute("/api/leads/$id/activities")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { id } = params;
        const res = await LeadController.getActivities(id);
        return new Response(JSON.stringify(res), {
          status: res.success ? 200 : 404,
          headers: { "Content-Type": "application/json" },
        });
      },
      POST: async ({ params, request }) => {
        const { id } = params;
        try {
          const body = await request.json();
          const res = await LeadController.logActivity(id, body);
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
