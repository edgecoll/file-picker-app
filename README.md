# File Picker App

*Automatically synced with your [v0.app](https://v0.app) deployments*

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/edgecolls-projects/v0-file-picker-app)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/projects/Xt40J8mVUfe)

## Overview

This repository will stay in sync with your deployed chats on [v0.app](https://v0.app).
Any changes you make to your deployed app will be automatically pushed to this repository from [v0.app](https://v0.app).

## Environment Variables

This application requires the following environment variables to be configured:

### Required Variables

1. **NEXT_PUBLIC_SUPABASE_URL** - Your Supabase project URL
   - Find this in your [Supabase Dashboard](https://supabase.com/dashboard) → Project Settings → API

2. **NEXT_PUBLIC_SUPABASE_ANON_KEY** - Your Supabase anonymous/public key
   - Find this in your [Supabase Dashboard](https://supabase.com/dashboard) → Project Settings → API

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

Your project is live at:

**[https://vercel.com/edgecolls-projects/v0-file-picker-app](https://vercel.com/edgecolls-projects/v0-file-picker-app)**

## Build your app

Continue building your app on:

**[https://v0.app/chat/projects/Xt40J8mVUfe](https://v0.app/chat/projects/Xt40J8mVUfe)**

## How It Works

1. Create and modify your project using [v0.app](https://v0.app)
2. Deploy your chats from the v0 interface
3. Changes are automatically pushed to this repository
4. Vercel deploys the latest version from this repository
