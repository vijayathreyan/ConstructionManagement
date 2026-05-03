# End-to-End Home Construction MVP Implementation Plan

Goal
- Deliver a cloud-hosted MVP for end-to-end home construction management (timeline, daily logs with photos, vendor tagging, cost and budget tracking, and reporting) using a free-tier friendly stack (Vercel + Supabase).

Architecture
- Frontend: Next.js app hosted on Vercel (Free tier) with serverless API routes.
- Backend/API: Serverless endpoints in Next.js API Routes.
- Database: Supabase PostgreSQL (Free tier) with Row-Level Security; Supabase Auth for user management.
- Storage: Supabase Storage for photos and bills.
- Exports/Imports: Excel (xlsx) import and PDF/Excel exports generated from serverless endpoints.

Tech Stack
- Frontend: React/Next.js
- Hosting: Vercel (Free)
- Backend: Next.js API Routes (serverless)
- Database: Supabase (Postgres) Free tier
- Storage: Supabase Storage
- Auth: Supabase Auth
- Data import: xlsx parser (on API layer)
- PDF/Excel export: HTML-to-PDF (Puppeteer/Playwright) or PDFKit

Scope
- In-scope: Timeline with daily logs, photo uploads, vendor tagging, cost entries (service/material split), bills, budgets, Excel import, PDF/Excel exports, search/filter, basic ACLs.
- Out-of-scope for MVP: multi-project support, advanced approvals/workflows, complex procurement logic.

Data Model (core entities)
- Project(id, name, start_date, location, currency, status)
- Vendor(id, name, category, contact)
- DayLog(id, project_id, date, notes, tests_performed, vendor_id, created_by, status)
- Photo(id, daylog_id, file_path, caption, tags, uploaded_by, timestamp)
- Bill(id, project_id, vendor_id, date, amount, currency, description, file_path)
- CostEntry(id, project_id, vendor_id, date, amount, category, description, linked_daylog_id)
- Budget(id, project_id, vendor_id, budget_amount, spent_amount, currency)
- Tag(id, name, color)
- DayLogTag(daylog_id, tag_id)

Milestones & Plan
- Milestone 1: Scaffolding: repo structure, Supabase project created, tables defined, ACLs implemented.
- Milestone 2: API layer: CRUD endpoints for core resources, import endpoints, and export endpoints.
- Milestone 3: UI: Timeline with daily logs and photo attachments; cost/budget dashboards; import UI; export UI.
- Milestone 4: Auth & permissions: role-based access control; basic audit log.
- Milestone 5: MVP polish: image compression, validation, basic tests, and documentation.

Planned Tasks (Grouped by Area)
- Setup & Infra
- Create repository scaffold; configure Vercel project; set environment variables for Supabase keys.
- Create Supabase project; enable Auth, Postgres, Storage; define tables and RLS policies; seed initial data.
- Implement CI/CD for deployments and previews.

- Photo optimization & mobile capture
- Add client-side image compression before upload (resize + WebP/JPEG encoding) to stay within free-tier storage limits.
- Enable camera capture on mobile (Android) via input type="file" with capture attribute; ensure the UI gracefully handles camera/gallery selection.
- PWA readiness: add manifest.json and plan for a light service worker to enable offline-ish usage and installability on Android devices.
- Enforce per-upload and total storage quotas with user-friendly warnings.
- Patch API to store compressed images and metadata (original_size, compressed_size, format_used).

- API Layer
- Build API surface for Project, Vendor, DayLog, Photo, Bill, CostEntry, Budget, Tag, DayLogTag.
- Implement import endpoints: parse Excel sheets; map to DayLog and CostEntry.
- Implement export endpoints: generate PDFs and Excel reports; ensure data fidelity.
- Implement file upload handlers for photos and bills (stored in Supabase Storage).
- Implement authentication checks and per-project access controls.

- Frontend
- Create pages: Timeline, Photo Gallery, Costs & Budget Dashboard, Import, Export.
- Build components: DayLogComposer, PhotoUploader, TimelineView, BudgetChart, VendorSelector, TagFilter.
- Integrate PhotoUploaderWithCompression: use client-side compression for image uploads and enable mobile camera capture (Android).
- Update DayLogComposer to use PhotoUploaderWithCompression for per-day photo attachments.
- Integrate with Supabase via client library; implement optimistic UI where appropriate.
- Implement search/filter for logs and costs; tagging support.

- Data Management & UX
- Image optimization on upload (web-optimized formats); size limits; lazy loading of photos.
- Excel import validation; error reporting for invalid rows.
- PDF/Excel export templates; ensure consistent formatting for reports.
- Basic accessibility and keyboard navigation.

- Testing
- Unit tests for API endpoints; integration tests for core flows; end-to-end smoke tests.
- Manual QA steps for data import/export and end-to-end scenarios.

- Security & Compliance
- Implement row-level security for per-project isolation.
- Ensure env var safety; avoid leaking secrets in logs.

Risks & Mitigations
- Storage growth: implement compression, per-upload size limits, archiving old data if needed.
- Free-tier quotas: monitor DB size, storage usage, and function invocations; plan upgrades if needed.
- Complexity creep: keep MVP focused; defer advanced procurement/workflows.

Acceptance Criteria
- MVP deployed on Vercel with a Supabase backend and storage; free-tier limits do not exceed expected usage for a single project with 2-3 collaborators.
- Timeline with daily logs and photos; searchable and filterable by date/vendor/tag.
- Cost tracking with vendor splits, bills, and project budget; multiple report exports (PDF/Excel/CSV).
- Excel import works for logs and costs; PDF exports generate valid reports.
- Authentication and per-project access controls in place.

Open Questions for Next Step
- None at plan level; proceed to implementation with the above architecture and tasks.

Execution note
- I will proceed with Subagent-Driven Development to break this plan into concrete tasks and start implementation in the next turn.
