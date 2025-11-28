# Setup Guide

This guide will help you set up the project after cloning the repository. Follow the steps in order to get your development and production environments running.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed and configured:

### 1. Node.js

**Required Version:** Node.js 20.x or higher

**Installation:**
- **macOS/Linux:** Use [nvm](https://github.com/nvm-sh/nvm) or download from [nodejs.org](https://nodejs.org/)
- **Windows:** Download from [nodejs.org](https://nodejs.org/) or use [nvm-windows](https://github.com/coreybutler/nvm-windows)

**Verify Installation:**
```bash
node --version  # Should show v20.x.x or higher
npm --version   # Should show 10.x.x or higher
```

### 2. SQLite

SQLite is used as the database for this project. It comes pre-installed on macOS and most Linux distributions.

**Verify SQLite:**
```bash
sqlite3 --version  # Should show 3.x.x or higher
```

**Note:** If SQLite is not installed:
- **macOS:** Already included, or install via Homebrew: `brew install sqlite`
- **Linux:** `sudo apt-get install sqlite3` (Debian/Ubuntu) or `sudo yum install sqlite` (RHEL/CentOS)
- **Windows:** Download from [sqlite.org](https://www.sqlite.org/download.html)

### 3. Fly.io CLI

Required for deploying to Fly.io.

**Installation:**
```bash
# macOS/Linux
curl -L https://fly.io/install.sh | sh

# Windows (PowerShell)
powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"
```

**Verify Installation:**
```bash
fly version
```

**Login to Fly.io:**
```bash
fly auth login
```

### 4. Google OAuth Credentials

You'll need to set up Google OAuth credentials for authentication.

**Setup Instructions:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API (or Google Identity Services API)
4. Navigate to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Configure the OAuth consent screen if prompted
6. **Application type:** Web application
7. **Authorized JavaScript origins:**
   - For development: `http://localhost:3000`
   - For production: `https://your-app-name.fly.dev` (or your custom domain)
8. Copy the **Client ID** and **Client Secret**

**Note:** This implementation uses the Google Sign-In JavaScript library (GSI), which handles authentication client-side. The Client ID is used directly in the frontend code.

---

## 🚀 Post-Repository Setup

After cloning the repository, follow these steps:

### Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Next.js 16.0.5
- React 19.2.0
- Prisma 5.22.0 (CLI and client)
- Authentication libraries (jsonwebtoken, google-auth-library)
- And other dependencies

**Note:** After installation, the Prisma CLI is available via `npx prisma`. You don't need to install Prisma separately - it's included as a dependency.

### Step 2: Set Up Environment Variables

Create a `.env.local` file in the project root:

```bash
cp .env.local.sample .env.local  # If a sample exists
# Or create it manually
```

Add the following environment variables to `.env.local`:

```bash
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=[Generate with: openssl rand -base64 32]

# Google OAuth (Public client ID for frontend)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=[your-google-client-id]

# Google OAuth (Server-side credentials)
GOOGLE_CLIENT_ID=[your-google-client-id]
GOOGLE_CLIENT_SECRET=[your-google-client-secret]

# Database
DATABASE_URL="file:./prisma/dev.db"

# JWT Token Expiration
# Format: number followed by unit (e.g., "30d" = 30 days, "7d" = 7 days, "24h" = 24 hours)
# Recommended: "30d" for development, "7d" or shorter for production
JWT_EXPIRES_IN=30d

# API URL (for frontend)
# Use full URL (e.g., "http://localhost:3000") for cross-origin requests
# Use empty string or relative path for same-origin requests
NEXT_PUBLIC_API_URL=http://localhost:3000

# Node Environment
NODE_ENV=development
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

**Important:** Replace all placeholder values (e.g., `[your-google-client-id]`) with your actual credentials.

### Step 3: Set Up the Database

**Generate Prisma Client:**
```bash
npm run db:generate
```

**Run Database Migrations:**
```bash
npm run db:migrate
```

This will:
- Create the SQLite database file at `prisma/dev.db`
- Apply all migrations to set up the database schema

**Seed the Database (Optional):**

Before seeding, edit `prisma/seed.ts` and replace `admin@example.com` with your actual admin email address.

Then run:
```bash
npx prisma db seed
```

This creates an initial admin user in the database.

**Open Prisma Studio (Optional):**
```bash
npm run db:studio
```

This opens a web interface at `http://localhost:5555` to view and manage your database.

### Step 4: Start the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

**Verify Setup:**
- Visit `http://localhost:3000` - You should see "Hello World!"
- Try signing in with Google - The authentication flow should work
- Check the database - Your admin user should exist (if you ran the seed)

---

## 🚢 Fly.io Production Setup

### Step 1: Create a Fly.io App

If you haven't already created a Fly.io app:

```bash
fly launch
```

This will:
- Create a new app on Fly.io
- Generate or update `fly.toml` configuration
- Optionally deploy the app

**Note:** If the app already exists, you can skip this step.

### Step 2: Create a Persistent Volume for SQLite

SQLite requires a persistent volume to store the database file across deployments.

**Create the volume:**
```bash
fly volumes create data --region iad --size 1 --yes
```

**Note:** 
- Replace `iad` with your app's primary region (check `fly.toml`)
- The `--size 1` creates a 1GB volume (adjust as needed)
- For high availability, create multiple volumes in different regions

**Verify the volume was created:**
```bash
fly volumes list
```

### Step 3: Configure Volume Mount

The `fly.toml` file should already include the volume mount configuration:

```toml
[[mounts]]
  source = "data"
  destination = "/data"
```

If it's not present, add it to your `fly.toml` file.

### Step 4: Set Fly.io Secrets (Environment Variables)

Set all required environment variables on Fly.io:

```bash
# Generate a new NEXTAUTH_SECRET for production
openssl rand -base64 32

# Set all secrets
fly secrets set \
  NEXTAUTH_SECRET="[your-generated-secret]" \
  NEXT_PUBLIC_GOOGLE_CLIENT_ID="[your-google-client-id]" \
  GOOGLE_CLIENT_ID="[your-google-client-id]" \
  GOOGLE_CLIENT_SECRET="[your-google-client-secret]" \
  DATABASE_URL="file:/data/dev.db" \
  JWT_EXPIRES_IN="7d" \
  NEXT_PUBLIC_API_URL="https://your-app-name.fly.dev" \
  NODE_ENV="production"
```

**Important Notes:**
- `DATABASE_URL` must point to `/data/dev.db` (the mounted volume path)
- `NEXT_PUBLIC_API_URL` should be your production URL
- `JWT_EXPIRES_IN` should be shorter for production (e.g., "7d" instead of "30d")
- Update `NEXT_PUBLIC_GOOGLE_CLIENT_ID` with your production Google OAuth Client ID
- Make sure your Google OAuth authorized origins include your Fly.io domain

**Verify secrets are set:**
```bash
fly secrets list
```

### Step 5: Run Database Migrations on Fly.io

After the volume is mounted and secrets are set, run migrations:

```bash
fly ssh console -C "cd /app && npx prisma migrate deploy"
```

**Note:** If Prisma Client isn't generated, you may need to:
```bash
fly ssh console -C "cd /app && npx prisma generate && npx prisma migrate deploy"
```

### Step 6: Seed the Production Database (Optional)

If you want to create an admin user in production:

1. SSH into the Fly.io machine:
```bash
fly ssh console
```

2. Create a seed script or manually insert the admin user:
```bash
cd /app
npx tsx prisma/seed.ts
```

**Or** edit `prisma/seed.ts` with your admin email, then:
```bash
fly ssh console -C "cd /app && npx tsx prisma/seed.ts"
```

### Step 7: Deploy to Fly.io

```bash
fly deploy
```

This will:
- Build the Docker image
- Push it to Fly.io
- Deploy to your machines

**Monitor the deployment:**
```bash
fly status
fly logs
```

### Step 8: Verify Production Deployment

1. Visit your app: `https://your-app-name.fly.dev`
2. Test authentication flow
3. Verify the database persists across restarts

**Check if the database file exists:**
```bash
fly ssh console -C "ls -lh /data/"
```

You should see `dev.db` in the `/data/` directory.

---

## 🔧 Troubleshooting

### Database Issues

**Error: "Unable to open the database file"**
- Ensure the volume is created and mounted
- Check that `DATABASE_URL` points to the correct path (`file:/data/dev.db` for production)
- Verify migrations have been run

**Error: "Prisma schema validation"**
- Run `npm run db:generate` locally
- Ensure `DATABASE_URL` is set correctly in `.env.local`

### Authentication Issues

**Google Sign-In not working:**
- Verify `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set correctly
- Check that authorized JavaScript origins include your domain
- Ensure Google OAuth consent screen is configured

**JWT errors:**
- Verify `NEXTAUTH_SECRET` is set and is a secure random string
- Check that `JWT_EXPIRES_IN` is in the correct format (e.g., "30d", "7d", "24h")

### Fly.io Deployment Issues

**Build fails:**
- Check that all TypeScript errors are resolved
- Verify all dependencies are in `package.json`
- Review build logs: `fly logs`

**App crashes on startup:**
- Check environment variables: `fly secrets list`
- Verify database migrations: `fly ssh console -C "cd /app && npx prisma migrate status"`
- Review application logs: `fly logs`

**Database not persisting:**
- Verify volume is created: `fly volumes list`
- Check volume mount in `fly.toml`
- Ensure `DATABASE_URL` points to the mounted volume path

---

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Fly.io Documentation](https://fly.io/docs)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [SQLite Documentation](https://www.sqlite.org/docs.html)

---

## ✅ Setup Checklist

Use this checklist to track your setup progress:

### Prerequisites
- [ ] Node.js 20.x installed
- [ ] npm installed
- [ ] SQLite installed
- [ ] Fly.io CLI installed and authenticated
- [ ] Google OAuth credentials created

### Local Development
- [ ] Dependencies installed (`npm install`)
- [ ] `.env.local` file created with all variables
- [ ] Database migrations run (`npm run db:migrate`)
- [ ] Database seeded (optional)
- [ ] Development server running (`npm run dev`)
- [ ] Authentication tested locally

### Production (Fly.io)
- [ ] Fly.io app created
- [ ] Persistent volume created
- [ ] Volume mount configured in `fly.toml`
- [ ] All secrets set on Fly.io
- [ ] Database migrations run on Fly.io
- [ ] Database seeded on Fly.io (optional)
- [ ] App deployed successfully
- [ ] Production authentication tested

---

**Need Help?** Check the troubleshooting section above or review the project's ticket documentation in the `tickets/` directory.

