
### #1 - Style a sidebar
- **Date:** 2026-09-29
- **Member:** Jane Doe
- **Tool / model:** free-tier assistant
- **Files:** `prototype.js`
- **Prompt (verbatim):**

  ```
    Help me style a the sidebar css
  ```

### #2 - Review of ReviewForm
- **Date:** 2026-11-24
- **Member:** Osezele Izibili
- **Tool / model:** Chatgpt
- **Files:** `paper-critic/src/components/review-form/review-form.tsx`
- **Prompt (verbatim):**

  ```
    Review, suggest and explain
  ```

- **What I kept/changed:** I wrote the form myself and asked the AI to look
  it over. It added the `FormEvent` type for the submit handler and the
  `.trim()` check for empty fields. I kept both.

### #3 - User Sign-in / Sign-up page
- **Date:** 2026-12-15
- **Member:** Noah Hewitt
- **Tool / model:** Claude Code (Claude Opus 5.5)
- **Files:** `paper-critic/src/sign-in.tsx`, `paper-critic/src/sign-in.module.css`
  (later split into components, see #9), `paper-critic/src/main.tsx` (`/login` route)
- **Prompt (verbatim):**

  ```
    Can you make a custom sign in page. write only UI code.
  ```

- **What the AI did:** Explained how to set up a Cognito user pool and app client,
  sign users in from the frontend, and verify their tokens on the backend. It
  wrote no code.

### #5 - Sidebar account area (avatar, name, log out)
- **Date:** 2026-12-15
- **Member:** Noah Hewitt
- **Tool / model:** Claude Code (Claude Opus 5.5)
- **Files:** `paper-critic/src/components/side-bar/side-bar.tsx`,
  `paper-critic/src/components/side-bar/side-bar.module.css`
- **Prompts (verbatim, in order):**

  ```
    Can you add simple UI with a circular placeholder profile picture in the bottom right of the side bar, with a clickable text showing either the username or Log in if it hasn't logged in yet. Only write UI code.
  ```
  ```
    Can you move it to the bottom left instead.
  ```
  ```
    Can you make it so that clicking on the profile picture activates the same onAccountClick sequence
  ```
  ```
    Can you add a logout Icon, make only UI changes
  ```

- **What the AI did:** Added the round placeholder avatar and the clickable
  name / "Log in" text, moved them to the bottom left, made the avatar part of
  the same button, and added a log-out icon button. I wrote the code that
  reads the signed-in user myself; the AI later switched it to Amplify (#8).

### #6 - Profile page header from a wireframe
- **Date:** 2026-12-15
- **Member:** Noah Hewitt
- **Tool / model:** Claude Code (Claude Opus 5.5)
- **Files:** `paper-critic/src/components/profile-header/profile-header.tsx`,
  `paper-critic/src/components/profile-header/profile-header.module.css`,
  `paper-critic/src/profile.tsx`
- **Prompt (verbatim, with a wireframe image attached):**

  ```
    Can you make a profile page using this wireframe. Only write UI code.
  ```

- **What the AI did:** Built the `ProfileHeader` component: a large avatar,
  the name with an edit pencil, a description, and the "My favourite genres
  are..." and "I want to get into..." boxes. It placed the header above the
  existing My Books section.

### #7 - Script to run backend and frontend together
- **Date:** 2026-12-15
- **Member:** Noah Hewitt
- **Tool / model:** Claude Code (Claude Opus 5.5)
- **Files:** `dev.mjs`, `package.json` (repo root)
- **Prompt (verbatim):**

  ```
    Can you create a script to run both the backend and frontend together.
  ```

- **What the AI did:** Wrote `dev.mjs`, which starts `npm run dev` in both apps
  with coloured `[backend ]` / `[frontend]` prefixes and stops both on Ctrl+C.
  It's run with `npm run dev` from the repo root.

### #10 - Blur overlay for signed-out users
- **Date:** 2026-12-16
- **Member:** Noah Hewitt
- **Tool / model:** Claude Code (Claude Opus 5.5)
- **Files:** `paper-critic/src/components/blur-overlay/blur-overlay.tsx`,
  `paper-critic/src/components/blur-overlay/blur-overlay.module.css`,
  `paper-critic/src/components/review-form/review-form.tsx`
- **Prompt (verbatim):**

  ```
    Can you finish the blur overlay.
  ```

- **What the AI did:** I had started `BlurOverlay`. The AI made it cover its
  parent (the old CSS gave it no size) and centre whatever is placed inside it.
  It also put the overlay over the review form when signed out and fixed the
  field names read from `useCurrentUser`. I then moved the message and Log in
  button into my own `SignInLock` component.

### #12 - Review UI update
- **Date:** 2026-12-16
- **Member:** Noah Hewitt
- **Tool / model:** Claude Code (Claude Opus 5.5)
- **Files:** `paper-critic/src/components/review/review.tsx` (+ CSS),
  `components/review-section/review-section.tsx` (+ CSS),
  `components/review-form/review-form.tsx` (+ CSS),
  `paper-critic/src/concept/review-entry.ts`
- **Prompt (verbatim):**

  ```
    Can you update the review UI.
  ```

- **What the AI did:**
  - Review cards now show dates.
  - Your own review is pinned and highlighted, with a "You" badge and Edit and
    Delete (Delete asks to confirm).
  - The form got a heading, a character counter and a Cancel button.

### #14 - Profiles stored in DynamoDB, viewable by others
- **Date:** 2026-12-16
- **Member:** Noah Hewitt
- **Tool / model:** Claude Code (Claude Opus 5.5)
- **Files:**
  - Backend: `paper-critic-backend/src/profile-db.ts`, `profile-api.ts`,
    `scripts/setup-profiles-table.ts`, `index.ts`, `package.json`
  - Frontend: `paper-critic/src/concept/profile.ts`,
    `hooks/useMyProfile.ts`, `hooks/api-helpers.ts`, `hooks/useReviews.ts`,
    `profile.tsx` (+ CSS), `main.tsx`,
    `components/profile-header/profile-header.tsx` (+ CSS),
    `components/review/review.tsx` (+ CSS),
    `components/side-bar/side-bar.tsx`
- **Prompt (verbatim):**

  ```
    Can you make the profile data store on a database as well. Allow others to view each others profiles.
  ```

- **What the AI did:**
  - Added a read-only `/profile/:username` page, linked from review author
    names.