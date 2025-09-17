# File Picker App

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/edgecolls-projects/v0-file-picker-app)

## Environment Variables

This application requires the following environment variables to be configured:

### Required Variables

1. **NEXT_PUBLIC_SUPABASE_URL** - Your Supabase project URL

2. **NEXT_PUBLIC_SUPABASE_ANON_KEY** - Your Supabase anonymous/public key

3. **NEXT_PUBLIC_BACKEND_URL** - Your backend API URL that handles Google Drive connections
   - This should point to your backend service that manages Google Drive API integration

### Setup Instructions

1. Copy `.env.example` to `.env.local`:
   \`\`\`bash
   cp .env.example .env.local
   \`\`\`

2. Fill in your actual values in `.env.local`

3. For Vercel deployment, add these variables in your [Vercel Project Settings](https://vercel.com/dashboard) → Environment Variables

## Deployment

This application is live at:

**[https://vercel.com/edgecolls-projects/v0-file-picker-app](https://vercel.com/edgecolls-projects/v0-file-picker-app)**
