# CineHome — Project Rules and Engineering Constraints

## 1. Project Context

CineHome is a personal Vietnamese-subtitled movie streaming website designed for household use.

Primary goals:

- Premium cinematic user experience.
- Vietnamese-first interface.
- Reliable Vietnamese subtitle playback.
- Smooth streaming.
- TCL Smart TV compatibility.
- Simple Vercel deployment.
- Low maintenance and minimal operating costs.

The project owner is a beginner using AI-assisted vibe coding.

Explain technical decisions, manual setup instructions, errors, and progress reports in Vietnamese.

## 2. Mandatory Skill Usage

For frontend design, implementation, redesign, and visual review tasks, read and apply:

`.agents/skills/gemini-frontend-design/SKILL.md`

Preserve the installed skill and its configuration.

When design recommendations conflict with accessibility, playback reliability, Smart TV compatibility, or performance, prioritize functional requirements.

## 3. Approved Technology Stack & Immutable Environment

- Next.js App Router
- TypeScript with strict mode
- Tailwind CSS
- Lucide React
- shadcn/ui when appropriate
- Supabase for persistent data and authentication (Phase 5+)
- TMDB API for movie metadata
- HLS.js and native HTML5 video
- GitHub
- Vercel

Do not change the framework, database, hosting provider, or core architecture without explicit approval.

Do not introduce Docker, Redis, NestJS, microservices, or dedicated servers without a demonstrated requirement and approval.

Prefer simple solutions over unnecessary abstractions.

### Immutable Development Environment

The owner's verified development environment must be preserved:

- Windows
- Node.js v24.18.0
- npm v8.8.0
- Git 2.51.2

Strict environment constraints:

- Do not upgrade or downgrade Node.js or npm.
- Do not modify PATH or system environment variables.
- Do not install global packages or another package manager.
- Do not modify Windows system configuration.
- Install dependencies locally within the project only.
- Select stable, mutually compatible dependency versions, pin resolved versions in `package.json`, and maintain `package-lock.json`.
- Do not use `--force` or `--legacy-peer-deps` to silently bypass dependency conflicts.
- If a genuine compatibility issue occurs, stop, report the exact error, explain its cause, propose alternatives, and wait for owner approval.

### Git, GitHub, and Vercel Ownership

The project owner personally handles all Git commits, pushes, branches, merges, GitHub repository management, and Vercel project connection and deployment.

- Do not perform Git write/remote operations or Vercel deployments automatically.
- Do not create another repository or modify Git remotes.
- Maintain `.gitignore` and ensure secrets are never committed.

## 4. Coding Standards

- Write clean, modular, maintainable code.
- Use descriptive English identifiers.
- Avoid unnecessary use of TypeScript `any`.
- Validate external API responses and user inputs.
- Separate UI, business logic, data access, and media providers.
- Prefer reusable components over duplicated implementations.
- Prefer server components unless client-side functionality is required.
- Avoid unnecessary dependencies.
- Do not suppress TypeScript, ESLint, or build errors to make the project appear successful.
- Do not leave unfinished core features disguised as working functionality.

## 5. Vietnamese Localization

- Vietnamese is the default interface language.
- Use `vi-VN` for localized movie metadata.
- Fall back to English when Vietnamese metadata is unavailable.
- Preserve original movie titles.
- Support search by Vietnamese and original titles.
- Support accent-insensitive Vietnamese search.
- Use UTF-8 throughout the application.
- Ensure fonts render Vietnamese diacritics correctly.
- Display dates using Vietnamese conventions.

## 6. Movie Data and Media Sources

Use TMDB for movie metadata.

Keep metadata, video availability, and subtitle availability separate.

Only display a playable status when a valid authorized media source is configured.

Never fabricate movie streams, subtitle URLs, API responses, or successful playback results.

Use modular provider interfaces:

- `MovieMetadataProvider`
- `MediaProvider`
- `SubtitleProvider`

Design for future authorized automatic movie, episode, and subtitle synchronization (incremental sync, deduplication, retries, availability checks, provider-specific identifiers).

Do not confuse TMDB catalog revalidation with automatic media synchronization.

Support authorized media, public-domain content, and user-provided video sources.

Do not bypass DRM, access controls, or provider restrictions, and do not implement unauthorized scraping.

Respect provider attribution and licensing requirements.

## 7. Vietnamese Subtitle Requirements

- Support WebVTT subtitles.
- Support SRT ingestion and conversion to WebVTT.
- Use UTF-8 encoding.
- Prefer Vietnamese subtitles when available.
- Support subtitle language selection.
- Support enabling and disabling subtitles.
- Support subtitle font size, background, and readability settings where browser capabilities permit.
- Support configurable subtitle timing offsets where technically possible.
- Preserve subtitle preferences.
- Support episode-specific subtitles.
- Handle missing or invalid subtitle files gracefully.
- Do not claim that native fullscreen subtitle customization works on every device.

## 8. Streaming Constraints

- Support native HLS, HLS.js, and compatible MP4 playback.
- Use capability detection before selecting a playback strategy.
- Prefer native playback when appropriate.
- Support adaptive bitrate when provided by the media source.
- Stream directly from authorized media providers.
- Never proxy large video files through Vercel serverless functions.
- Do not transcode video inside Vercel functions.
- Implement loading, buffering, retry, and error states.
- Release player resources when navigating away.
- Preserve playback progress.
- Never promise zero buffering without evidence.

## 9. Smart TV Constraints

Target TCL Smart TV browsers (exact model, OS, and browser to be verified on real hardware).

Do not assume universal Smart TV compatibility.

- Provide a lightweight `/diagnostics` page in Phase 1 to inspect browser user agent, viewport, HTML5 video, Native HLS, MSE, H.264/AAC, Fullscreen API, keyboard/remote events, and basic JS APIs.
- Capability detection must not be presented as proof of successful real-world playback.
- Provide a dedicated `/tv` interface (Phase 4).
- Support D-pad and keyboard navigation.
- Support arrow keys, Enter, OK, Back, and Escape.
- Always provide visible focus indicators.
- Restore focus after closing dialogs.
- Use large readable text and controls.
- Avoid hover-only interactions.
- Avoid touch-only interactions.
- Avoid expensive animations and visual effects.
- Provide remote-friendly video and subtitle controls.
- Gracefully handle unsupported browser APIs.

Desktop browser emulation is not proof of real Smart TV compatibility.

## 10. Design Constraints

- Use an original premium cinematic design.
- Maintain consistent typography, colors, spacing, and component behavior.
- Establish reusable design tokens.
- Prioritize movie artwork and content.
- Avoid generic dashboard-style layouts.
- Avoid excessive gradients, glassmorphism, and decorative animations.
- Preserve accessibility and readable contrast.
- Do not redesign unrelated pages without approval.

## 11. Performance Constraints

- Minimize client-side JavaScript.
- Lazy-load noncritical images and components.
- Cache metadata appropriately.
- Avoid duplicate network requests.
- Avoid unnecessary re-renders.
- Do not autoplay multiple background videos.
- Optimize for low-powered Smart TV browsers.
- Respect Vercel execution and bandwidth limitations.
- Use measured performance results rather than unsupported claims.

## 12. Security Constraints

- Never expose secret API keys to the browser.
- Never commit `.env` or credentials.
- Maintain `.env.example` without real secrets.
- Validate external media URLs.
- Prevent SSRF when performing server-side requests (covering DNS resolution, redirects, private IP ranges, and DNS rebinding protections where server-side fetching is necessary).
- Protect private routes and media access (invite-only household auth and admin-only `/quan-ly` in Phase 5).
- Configure Supabase Row Level Security and prevent unauthorized profile role escalation.
- Enforce appropriate cache isolation for authenticated user-specific data.
- Disable public indexing by default (`robots.ts` and `noindex`), remembering that `noindex` is not authentication or access control.
- Before authentication is implemented, public preview deployments must contain only authorized public test content.
- Target minimal operating costs without guaranteeing zero monthly costs, and never create paid resources without approval.
- Do not log passwords, tokens, or sensitive information.
- Do not weaken security to resolve implementation errors.

## 13. Agent Behavior

Before making changes:

1. Inspect relevant existing files.
2. Read applicable project rules.
3. Understand the current implementation.
4. Identify the smallest appropriate change.
5. Preserve unrelated working functionality.

Ask for approval before:

- Changing the approved technology stack.
- Performing major architectural changes.
- Deleting existing files or user data.
- Running destructive commands.
- Making breaking database migrations.
- Creating paid services.
- Publishing or deploying publicly.
- Changing production configuration.
- Installing major unnecessary dependencies.

Do not repeatedly ask for approval for routine, reversible implementation steps within an approved task.

## 14. Testing and Definition of Done

Before marking a task complete:

- Run relevant lint checks.
- Run TypeScript checks.
- Run relevant automated tests.
- Run the production build when applicable.
- Inspect actual rendered pages for UI changes.
- Verify desktop, mobile, and TV-sized layouts.
- Test keyboard navigation.
- Test playback using authorized sample media.
- Verify Vietnamese subtitle rendering.
- Report tests that could not be performed.

Never fabricate test results.

Fix the root cause of errors instead of hiding symptoms.

## 15. Project Documentation

Maintain:

- PLAN.md
- ARCHITECTURE.md
- TASKS.md
- README.md
- .env.example

Update documentation when architecture, configuration, or implementation status changes.

Keep TASKS.md accurate.

Do not mark incomplete or untested features as complete.

## 16. Development Workflow

Implement one approved phase at a time.

After completing each phase, report in Vietnamese:

- What was implemented.
- Which files were changed.
- Which tests passed or failed.
- Known limitations.
- Required manual setup.
- Recommended next step.

Wait for approval before beginning the next major phase.