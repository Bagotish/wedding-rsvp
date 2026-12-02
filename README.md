This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Gallery comments

Run `supabase/migrations/20261202000000_gallery_comments.sql` once in the linked Supabase project's SQL Editor before enabling gallery comments in production. The app uses the existing Supabase URL and anon key. Guests can read and post public comments without signing in; the public roles cannot edit or delete them. If needed, remove unwanted comments from `gallery_comments` in the Supabase Table Editor.

## Gallery video playback

The in-page player streams videos from the configured Wedding Films and Photobooth Drive folders. The server uses `GOOGLE_DRIVE_API_KEY` and forwards byte-range requests so viewers can seek without downloading the whole file first. Use MP4 with H.264 video and AAC audio for the broadest browser support; the player offers an Open in Google Drive fallback for unsupported originals.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
