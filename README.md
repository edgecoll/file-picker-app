# File Picker App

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

## Start the project

1. Run `npm install' to install all npm dependencies required

2. Run `npm run dev` to start the project in `http://localhost:3000``

## Test the project

This project contains unit testing for the main important components and utilities. Run `npm run test` to execute unit tests

## Deployment

This application is live and optimized for desktop and mobile at:

**[https://edu-file-picker.vercel.app/](https://edu-file-picker.vercel.app/)**

## Blockers during the creation of this app

1- My company laptop did not allow me to run jupyter notebook correctly.. I spend some valuable time here... finally, I used my wife's laptop to get the documentation (installing Python and others)

2- I’ve sent you an email with a couple of questions, but I haven’t received any guidance yet. In the meantime, I’ve continued with the implementation. The application works overall, but there are still some 'issues': deleting a file from a specific knowledge base is not possible, and existing knowledge bases cannot be listed.
