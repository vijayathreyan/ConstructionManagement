# Design: End-to-End Home Construction Management (Cloud-Hosted MVP)

Author: OpenCode
Date: 2026-05-03

Purpose
- Provide a cloud-hosted web app to manage a home construction project from start to finish, focusing on timeline, daily logs, photos, vendor tagging, and cost/budget tracking. MVP designed for free-tier viability across all layers (frontend, API, database, storage).

Scope (MVP)
- Timeline view with daily entries, tests/work performed, and photo attachments.
- Photo handling: upload, caption, tag, and searchable gallery; per-day attachment support.
- Cost management: per-vendor cost entries with service vs material split; bills/vouchers upload.
- Budget tracking: per-vendor budgets and project-wide summary; burn chart ideas.
- Import/export: Excel import for logs and costs; PDF/Excel/CSV exports for reports; PDF export for project snapshot and daily logs.
- Search, tag, and filter across logs and costs.
- Simple authentication and multi-user roles (Owner/Admin, Collaborator, Vendor).

Non-goals
- Not implementing contractor-finalization workflows in MVP; those are manual per user request. Later phases can add optional governance features.
- Multi-project management is out of scope for MVP but the data model supports it with a single project first.

Architecture overview
- Frontend: Next.js app hosted on Vercel (Free tier suitable for MVP).
- Backend: Serverless API routes (Next.js API Routes) on Vercel or edge functions as needed.
- Database: Supabase PostgreSQL (Free tier) with Supabase Auth for authentication and row-level access.
- Storage: Supabase Storage for photos and bills.
- Exports/Imports: Excel import (xlsx parser) and HTML-to-PDF generation for PDFs (via serverless endpoints).
- Environment: GitHub + Vercel/Supabase integration for CI/CD; environment variables managed via Vercel and Supabase projects.

Data model (core tables)
- Project: id, name, start_date, location, currency, status
- Vendor: id, name, category (service|material), contact, currency
- DayLog: id, project_id, date, notes, tests_performed, vendor_id (assigned), created_by, status
- Photo: id, daylog_id, file_path, caption, tags, uploaded_by, timestamp
- Bill: id, project_id, vendor_id, date, amount, currency, description, file_path
- CostEntry: id, project_id, vendor_id, date, amount, category (service|material), description, linked_daylog_id
- Budget: id, project_id, vendor_id, budget_amount, spent_amount, currency
- Tag: id, name, color
- DayLogTag: daylog_id, tag_id

High-level data flows
- Create project and vendors -> timeline entries with photos and daily notes -> attach bills/costs -> budgets updated automatically via cost entries -> import/export flows for reporting.

Mobile & Camera Capture
- The UI must be mobile-first and accessible on Android Chrome. Design should be responsive with touch-friendly controls and fast access from small screens.
- PWA readiness: provide a manifest.json and optional service worker for offline-ish access and installability on mobile devices.
- Photo capture: support taking photos directly from the device camera when adding day-logs or photos, using an input element with capture attributes.
- Camera integration details:
  - Use <input type="file" accept="image/*" capture="environment"> to invoke the camera on Android devices.
- Image handling:
  - Client-side image compression before upload (resize and re-encode to WebP/JPEG) to minimize storage and bandwidth usage on free tiers.
- PDF/Excel: allow PDF/Excel attachments with server-side size checks and compression when feasible; try to keep within quotas.

API surface (high-level)
- CRUD: Project, Vendor, DayLog, Photo, Bill, CostEntry, Budget, Tag
- Import endpoints: import-logs, import-costs (Excel files mapped to DayLog and CostEntry)
- Export endpoints: export-pdf, export-excel (logs, costs, project snapshot)
- Auth-protected access; per-project ACLs with roles

UI components (key screens)
- Timeline screen: calendar/tiner timeline with day entries, tests, notes, and per-day photo attachments
- Photo gallery: inline in day entries and a gallery view; search by caption, tag, date, vendor
- Costs & Budget dashboard: per-vendor budgets, project-wide summary, charts/visuals
- Import/Export UI: file pickers for Excel imports and export actions
- Vendors & Roles: simple ACL management for Owner/Admin and Collaborators; vendor view

Security and permissions
- Supabase Auth handles user authentication
- Row-level security (RLS) to restrict DayLog, Photo, Bill, and CostEntry to projects that the user belongs to or is assigned
- Roles: Owner/Admin, Collaborator, Vendor; define CRUD permissions per role per resource

Testing strategy
- Unit tests for API endpoints and data validations
- Integration tests for flows: create day log with photo, add cost entry, upload bill, export reports
- Manual tests for Excel import and PDF export; ensure data fidelity

Deployment plan
- Step 1: Scaffold Next.js app; configure Supabase client; setup auth
- Step 2: Implement data layer (tables, RLS, seeds)
- Step 3: Build core UI: Timeline + Photo gallery, Costs + Budget dashboard
- Step 4: Implement import/export (Excel import, PDF/Excel export)
- Step 5: Setup continuous deployment on Vercel; connect Supabase project
- Step 6: Validate free-tier limits and monitor usage (DB size, storage, bandwidth)

Risks and mitigations
- Storage growth (photos): implement image compression, size limits, and optional archival/export flow
- Free-tier quotas: monitor database size and storage; plan to archive or tier data as needed
- PDF/Excel export cost in serverless: keep exports lightweight; cache frequent reports if needed

Milestones and success criteria
- Milestone 1: MVP data model and API scaffold in place; basic auth and project creation working
- Milestone 2: Timeline with daily logs and photo uploads functional
- Milestone 3: Cost entries, bills, budgets, and basic reports exported to PDF/Excel
- Milestone 4: Excel import for logs and costs; PDF project snapshot
- Success: MVP demonstrably supports end-to-end logs, photos, costs, and reports for a single project with a few collaborators within free-tier limits

Open questions
- None explicit at design level; propose to confirm UI preferences during implementation planning

Path for reference
- Design doc path: docs/superpowers/specs/2026-05-03-home-construction-design.md
