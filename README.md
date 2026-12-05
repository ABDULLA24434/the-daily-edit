# THE DAILY EDIT

A Next.js news discovery website with live RSS headlines, search, category filters, browser-saved stories, dark mode, and Google Translate's language widget.

## Requirements
- Node.js 20.9 or newer
- npm

## Local setup
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Production check
```bash
npm run lint
npm run build
npm start
```

## News feeds
The server route at `app/api/news/route.ts` reads public RSS feeds. Feed availability can vary by publisher, region, and hosting provider. The site links to the original article rather than copying full publisher content.

## Languages
The page includes Google's website translation widget. It can offer many languages, but translation availability and quality are controlled by Google and are not guaranteed. For fully translated, search-indexable article pages, add a dedicated translation provider and a server-side translation workflow.

## Deploy to Vercel
1. Push this project to a GitHub repository.
2. Sign in to Vercel and import that repository.
3. Keep the detected Next.js build settings (`npm run build`).
4. Add your production domain in Vercel and configure DNS at your domain registrar.
5. Test the deployed site, news endpoint (`/api/news`), language selector, mobile layout, and legal pages.

## Revenue / advertising
This project does not include live ads or promise revenue. Apply to Google AdSense (or another ad network) using your real publisher details and domain. Approval is controlled by the provider. After approval, add the provider's official script and publisher ID, disclose cookies/advertising in the privacy policy, and test consent requirements for your audience and region. Never click your own ads or encourage invalid clicks.

## Before public launch
- Replace the example contact email and domain.
- Review legal pages for your actual business and jurisdiction.
- Confirm feed terms and attribution requirements for each source.
- Add a real contact address and ownership/about information.
- Apply for ad-network approval only after the site has original, useful editorial content and is ready for review.
