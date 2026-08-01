import { createFileRoute } from "@tanstack/react-router";
import { FollowUpController } from "../server/controllers";

export const Route = createFileRoute("/api/followups/$id")({
  server: {
    handlers: {
      PATCH: async ({ params }) => {
        const { id } = params;
        const res = await FollowUpController.completeFollowUp(id);
        return new Response(JSON.stringify(res), {
          status: res.success ? 200 : 400,
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});
