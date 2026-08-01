import { createFileRoute } from "@tanstack/react-router";
import { FollowUpController } from "../server/controllers";

export const Route = createFileRoute("/api/followups")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const type = url.searchParams.get("type") || "upcoming";
        const tcmId = url.searchParams.get("tcmId") || undefined;
        const res = await FollowUpController.getFollowUps(type as any, tcmId);
        return new Response(JSON.stringify(res), {
          status: res.success ? 200 : 400,
          headers: { "Content-Type": "application/json" },
        });
      },
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const res = await FollowUpController.createFollowUp(body);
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
