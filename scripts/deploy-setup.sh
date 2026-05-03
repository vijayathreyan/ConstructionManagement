#!/usr/bin/env bash
set -euo pipefail

echo "Deployment helper: Vercel + Supabase (admin-only MVP)"
echo
echo "Prerequisites:"
echo "- GitHub repository (private) or ability to create one"
echo "- Vercel account and CLI installed (vercel login)"
echo "- Supabase account (project to host database/storage)"
echo
echo "Steps (interactive):"
echo "1) Push code to GitHub (master/main) or create a new repo and push your current branch."
echo "2) In Vercel, create a new project by importing from the GitHub repo."
echo "3) Gather the following environment variables and set them in Vercel:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY"
echo "4) In Supabase, create the project (you can reuse an existing or start a new one). Then run the migrations:
   - Run the SQL migrations: db/migrations/2026-05-03-create-core-tables.sql and 2026-05-09-rls-setup.sql"
echo "5) In Supabase Storage, create bucket 'photos' with public access (or ensure the bucket exists)."
echo "6) In Vercel, add the above env vars under Project Settings -> Environment Variables for Production and Preview."
echo "7) Trigger a prod deploy in Vercel (or via CLI: vercel --prod)."
echo
echo "If you want me to perform these steps directly, provide me temporary read/write access to your GitHub repo, Vercel, and Supabase project, or share a machine-readable plan with credentials removed but with required actions."
echo
echo "Would you like me to proceed by generating a GitHub repo skeleton and a ready-to-run step-by-step plan, so you or your team can execute the deployment?"
