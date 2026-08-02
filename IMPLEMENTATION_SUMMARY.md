# Engineering Delivery Report: Lead Management CRM

This report details the implementation of the backend persistence layer, state synchronization, analytics aggregation, search optimization, and user experience updates completed for the CRM application.

---

## Project Overview
The project has been refactored from a mock client-side application into a server-backed application. A transaction-safe JSON file database, a structured backend API, and a state-synchronization layer in Zustand have been implemented. The UI has been updated to render calculated analytics, activity timelines, and customized follow-up reminders.

---

## Architecture
The application adopts a **Controller → Service → Repository** structural pattern:
*   **Controller Layer (`src/server/controllers.ts`)**: Handles incoming HTTP request parsing, executes validation with Zod schemas, and returns formatted responses.
*   **Service Layer (`src/server/services.ts`)**: Orchestrates business logic, including lead health score calculations, text-based summaries, and analytics metrics aggregation.
*   **Repository Layer (`src/server/repositories.ts`)**: Abstracted interface for data access. Isolates database reads and writes.

---

## Backend
*   **Datastore (`src/server/db.ts`)**: Uses a single JSON file store saved at `src/server/data/db.json`. To prevent concurrent write corruption, writes are buffered through an in-memory sequential promise queue. The datastore automatically creates backups (`db.backup.json`) before executing writes and falls back to the snapshot in case of failure.
*   **Data Seeder (`src/server/seed.ts`)**: Generates 30 realistic leads, with realistic phone formats, activity logs, follow-up parameters, and property tour metadata.

---

## API Layer
API routes are implemented as TanStack Route files utilizing the modern `createFileRoute` server handler pattern:
*   `GET /api/init` ([api.init.ts](file:///c:/Users/Hp/Desktop/gharpay/src/routes/api.init.ts)): Hydrates client state with seeded records and calculates initial lead health scores.
*   `GET /api/leads` / `POST /api/leads` ([api.leads.ts](file:///c:/Users/Hp/Desktop/gharpay/src/routes/api.leads.ts)): Collection endpoints.
*   `GET /api/leads/$id` / `PATCH /api/leads/$id` / `DELETE /api/leads/$id` ([api.leads.$id.ts](file:///c:/Users/Hp/Desktop/gharpay/src/routes/api.leads.$id.ts)): Individual record management.
*   `GET /api/leads/$id/activities` / `POST /api/leads/$id/activities` ([api.leads.$id.activities.ts](file:///c:/Users/Hp/Desktop/gharpay/src/routes/api.leads.$id.activities.ts)): Timeline events log endpoints.
*   `GET /api/followups` / `POST /api/followups` ([api.followups.ts](file:///c:/Users/Hp/Desktop/gharpay/src/routes/api.followups.ts)): Reminder list and creation endpoints.
*   `PATCH /api/followups/$id` ([api.followups.$id.ts](file:///c:/Users/Hp/Desktop/gharpay/src/routes/api.followups.$id.ts)): Marks follow-up task complete.
*   `GET /api/analytics` ([api.analytics.ts](file:///c:/Users/Hp/Desktop/gharpay/src/routes/api.analytics.ts)): Aggregates dashboard analytics.

---

## Frontend & State Management
*   **Zustand Sync Layer (`src/lib/store.ts`)**: Integrated background API sync inside the client store. On app mount in the main layout (`src/components/AppShell.tsx`), `init()` pulls the latest state. Modifying operations perform optimistic UI updates instantly, trigger a background async REST call, and call `refreshLead()` to pull the latest backend-calculated fields.
*   **Pipeline Alignment**: Standardized lead stages across all components:
    *   `new`: New lead.
    *   `contacted`: Lead has been contacted.
    *   `interested`: Visit/Tour scheduled.
    *   `qualified`: Visit/Tour completed.
    *   `negotiation`: Pricing negotiations active.
    *   `won`: Closed/Booked deal.
    *   `lost`: Dropped lead.
    *   *Affected files*: [easy.tsx](file:///c:/Users/Hp/Desktop/gharpay/src/routes/easy.tsx), [ImpactQueue.tsx](file:///c:/Users/Hp/Desktop/gharpay/src/components/impact/ImpactQueue.tsx), [ContactOutcomeChips.tsx](file:///c:/Users/Hp/Desktop/gharpay/src/components/crm10x/ContactOutcomeChips.tsx), [QuotationBuilder.tsx](file:///c:/Users/Hp/Desktop/gharpay/src/components/crm10x/QuotationBuilder.tsx), [atoms.tsx](file:///c:/Users/Hp/Desktop/gharpay/src/components/atoms.tsx).

---

## Analytics
*   **aggregated Metrics Dashboard (`src/routes/index.tsx`)**: Replaced hardcoded counters with an aggregated metrics panel showing:
    - **Total Leads**: Number of registered leads in database.
    - **Active Leads**: Leads not in `won` or `lost` stages.
    - **Qualified Leads**: Leads currently in `qualified` stage.
    - **Won Leads**: Leads currently in `won` stage.
    - **Lost Leads**: Leads currently in `lost` stage.
    - **Conversion Rate**: Percentage of total leads closed as `won`.
    - **Overdue Reminders**: Incomplete follow-ups with past due dates.
    - **Upcoming Reminders**: Incomplete follow-ups scheduled for the future.
    - **Average Lead Health**: Weighted health average across all active leads.
    - **Top Lead Source**: The source (e.g. Google, Instagram) with the highest count.

---

## Search & User Experience
*   **Advanced Lead Search (`src/routes/leads.tsx`)**: Expanded searching logic to query name, phone, email, company, source, preferred area, budget, and tags.
*   **Quick Actions Panel (`src/routes/leads.tsx`)**: Added inline click actions directly in rows:
    - **Log Call (☎)**: Automatically logs a phone activity to the timeline.
    - **WhatsApp Message (💬)**: Opens a WhatsApp templates pre-filled link.
    - **Email Lead (✉)**: Triggers mailto action pre-seeded with email addresses.
    - **Notes (📝)**: Focuses the lead control drawer directly onto timeline inputs.
*   **Activity Timeline (`src/components/LeadControlPanel.tsx`)**: Renders a vertical timeline showing calls, messages, status changes, and notes, accompanied by custom color-coded badges and timestamps.
*   **Follow-Up Scheduler (`src/components/LeadControlPanel.tsx`)**: Configures follow-up parameters (Date & Time, Priority: High/Medium/Low, Reminder Notes) and flags overdue items.
*   **Health Score Progress Bar (`src/components/LeadControlPanel.tsx`)**: Progress bar rendering red, orange, blue, or green colors corresponding to Poor, Average, Good, and Excellent ratings.
*   **Lead Summary Panel (`src/components/LeadControlPanel.tsx`)**: Renders the calculated text-based summary.

---

## Technical Decisions
1.  **JSON Datastore vs SQLite/Cloudflare D1**: In TanStack Start (Vinxi/Vite) edge-bundling setups on Windows, native SQLite bindings (such as `better-sqlite3`) frequently encounter permission errors (`EPERM`) and environment incompatibilities during builds. A sequential-queue JSON datastore was adopted to ensure build compatibility and database reliability.
2.  **Optimistic UI Updates**: Network latency is masked by immediately writing actions to the local Zustand store. When the server response resolves, the client is refreshed with the exact database-calculated parameters, preserving user responsiveness.
3.  **Controller → Service → Repository**: Avoids duplicate database querying code and simplifies moving business logic away from router-specific code.
4.  **Zod Schema Validation**: Controllers validate all payloads (e.g., Lead update patch, Activity creation inputs, FollowUp parameters) against Zod schemas prior to calling services, rejecting malformed requests at the network perimeter.
5.  **Buffered Concurrent Writes**: An asynchronous sequential processing queue (`Promise.resolve()`) forces database writes to execute in sequence, preventing simultaneous file access from causing file corruption.

---

## Build & Deployment
- Production compilation via `npm run build` succeeds locally.
- Codebase has been fully committed and pushed to the destination remote: `https://github.com/Rithvik-krishna/gharpayy.git`.

---

## Known Limitations
*   **JSON File Scaling**: The in-memory buffer database writes the entire dataset back to disk on change. This setup is highly effective for single-tenant MVPs but does not scale beyond several thousand active records.
*   **Authentication & Security**: The API routes currently lack authentication and role-based access control. All requests are processed anonymously.
*   **Concurrency**: Multiple active servers writing to the same filesystem database can overwrite changes since there is no distributed row-level locking.

---

## Future Improvements
1.  **Database Migration**: Migrate the repository layer to Cloudflare D1 or PostgreSQL using Drizzle ORM.
2.  **Authentication & Authorization**: Implement authentication (e.g. Auth0, NextAuth, or Firebase Auth) and restrict access to endpoints based on roles (Flow Ops, TCM, HR).
3.  **Audit Logs & Caching**: Add table-level audit tracking for stage updates and integrate Redis for performance metrics caching.
4.  **Automated Tests**: Implement Jest unit tests for the health score formula and Playwright integration tests for user workflows.
5.  **Pagination & Background Jobs**: Set up cursor-based pagination for lead searches, and configure background chron tasks to compute daily analytics summaries.

---

## Evolution of the Application
The CRM evolved from a mock frontend dashboard into a server-backed application. By mapping the database structures to the preexisting TypeScript models, we preserved the frontend UI layouts while adding durability. Refactoring deprecated router APIs into modern `createFileRoute` server handlers allowed us to build the backend logic directly within the TanStack Start framework, eliminating compilation conflicts and providing type-safety.
