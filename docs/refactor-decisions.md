# Refactor decisions

The locations below refer to the original template at b3ba59c. Its only test entry point was the root smoke script. No disabled tests were found.

## Shared contracts

- Make Zod schemas the source of request and response types. Keep Prisma in the database and server.
  - `packages/domain/src/common.ts:233` erases all parsed inputs with an any cast. Its discriminated union has three branches with the same true value. Envelope builders, guards and types repeat the same fields.
  - `user.ts:1`, `cart.ts:1` and `category.ts:1` export persistence inputs. This forces browser builds to generate Prisma. `product.ts:1` imports the barrel that exports it and describes an older catalog, showcase and gallery without any routes or consumers.
  - `auth.ts:13` and `user.ts:72` repeat password confirmation with different error paths. User and category list filters repeat pagination. Cart operations repeat ids, quantities and identical envelopes.
  - `error-codes.ts:7` repeats every key and status. `app-error.ts:1` and `common.ts:2` depend on each other. Three client/server Zod adapters format identical issues. Keep application error codes stable and distinguish client validation (422) from request validation (400).
- Share endpoint paths and cart arithmetic.
  - The route strings in server routers are copied in client auth, cart and category requests. The client storage and server cart service separately compute line prices, counts and totals.

## Server and storage

- Bind handlers to parsed inputs and authentication, and keep routes with their feature logic.
  - `apps/server/src/app.ts:12`, `middlewares/validation.middleware.ts:9` and the controllers depend on optional mutable request fields. `controllers/user.controller.ts:12` rewrites parameters for the current user. Express 5 already forwards rejected promises.
  - `services/abstract-crud.service.ts:67` forces six persistence hooks, arbitrary queries and unused cart methods. User and category services repeat sorting, projections, pagination, allowed inputs and missing-record handling. User field selection appears twice. Keep projections restricted to public fields.
  - `services/cart.service.ts:76` repeats cart creation, item increments and ownership checks. Parallel sync writes can lose duplicate quantities or leave partial changes. Keep rejection of a missing product on add and skipping discontinued products on sync.
- Give sessions one cookie policy, credential check and public user projection.
  - `services/auth.service.ts:33`, `controllers/auth.controller.ts:29` and both auth/error middleware duplicate projections, JWT cookie flags, header parsing and error handling. Public status needs to distinguish invalid sessions from database failures. Preserve Bearer precedence, cookie clearing on invalid credentials, admin checks and sanitized production errors.
  - `packages/database/src/client.ts:21` uses empty extensions and untyped operations. Inactive users are excluded inconsistently from lists and counts. Password hashing depends on the confirmation field. JWT precision belongs with token verification, not a one-second persistence offset.
- Use native Prisma ESM generation, package the engine and keep reset explicit.
  - `packages/database/scripts/fix-prisma-imports-robust.cjs:29` walks guessed output trees twice. `prisma.config.ts:16` requires a connection string even to generate code.
  - `src/seed/index.ts:11` drops data and indexes during ordinary seeding. Product fixtures require an incorrectly typed category result and user results are discarded. Keep sample data repeatable without overwriting existing accounts.
  - `docker-compose.yml` starts a standalone database despite transaction usage. `apps/server/src/utils/env.ts:8` rejects the example local URL and assumes one order of Atlas parameters. `index.ts:15` listens before connecting and repeats logging. Keep explicit startup failure and shutdown handling.

## Client

- Give the HTTP client ownership of configuration, response parsing and error classification.
  - `apps/client/src/config/env.ts:11` depends on rendering a sibling component before requests. `lib/api-client.ts:7` installs pass-through interceptors. Every request reimplements schema parsing. Dev and preview proxy settings are duplicated.
  - `lib/react-query.ts:9` special-cases a nonexistent query key and casts arbitrary errors to Axios. `lib/errors/errors.ts:10` guesses response shapes. Keep bounded retries for transient failures, local error recovery and critical error propagation.
- Separate session reads from transitions and colocate cart state with the cart.
  - `lib/auth/index.tsx`, `components/layouts/root-layout.tsx:18` and `features/cart/api/get-cart.ts:37` use incompatible mutation keys and a nonreactive auth snapshot. Logout reports success before completion. Account changes can reuse cached user and cart data.
  - Cart queries fabricate four copies of server envelopes for local data. UI handlers carry two ids and have an required item ID marked optional. `lib/cart-storage.ts:14` shares a mutable empty array and trusts stale totals. Preserve the storage key, fallback for unavailable or invalid storage, and best-effort login sync. Clear transferred data only after success.
- Share auth form fields and simplify UI state and routing.
  - Login and signup repeat controls, password visibility, errors and navigation. Signup resets the entire form to revalidate. `hooks/use-toast.ts:9` keeps globals, unused commands and million-millisecond timers for a single visible toast.
  - `app/router.tsx:13` converts untyped modules for unused actions and a no-op loader. `config/paths.ts` lists unimplemented routes and duplicates URLs. Keep existing links, branding and responsive navigation. Remove unreachable components, assets and dependencies.

## Workspace

- Make build, lint and run commands follow actual dependencies.
  - Legacy ESLint configs, a missing Next.js preset, raw flat-config extends and absent server lint leave packages unchecked. Turbo parallel startup bypasses dependency builds. Type-check scripts and build configs diverge. Client env inputs are absent from the build cache key.
  - The keep-alive workflow targets a nonexistent products endpoint and masks failures. Template guides duplicate thousands of lines of outdated examples. Point setup and extension guidance at the actual implementation.
  - `smoke-test.mjs:24` times out only until headers, accepts unauthenticated errors as success and assumes one port. Preserve the public health format and verify the advertised API against a disposable replica set.

## Review findings

- Keep cart transfers and cache changes tied to the session that initiated them.
  - A pending mutation could complete after a session change. A signup or a failed transfer could leave unsynced items hidden until logout deleted them. Use the same transfer on login and signup, retain the guest items on failure and reject stale cache writes.
- Send successful authentication to a working route.
  - The template redirects to account and profile pages that have no implementation. Use home by default and preserve explicit local return destinations.
- Apply the API contract to rate limits and list sorting.
  - Three limiters returned two unrelated error formats, losing retry guidance. Share the HTTP 429 error path. Use the public projection to reject private or unknown sort keys before Prisma sees them.
- Remove only transferred quantities from guest storage.
  - Clearing the entire saved cart after a successful request discarded additions from another tab. A regression test now pauses the request and adds both an existing product and a new one.
- Generate the database client before seeding and build the native engine on the target platform.
  - Seeding assumed a previous build had populated an ignored directory. A shared Turbo cache could also restore an engine for the wrong operating system. The database build bypasses that cache.

## Retained behavior

The starter exposes cart add and clear operations even though the sample navigation only changes quantities and removes items. The hooks remain available for a product or checkout page. The keep-alive workflow still targets the original demo services. Database resets remain explicit. Prisma needs a primary for transactions, so Compose waits for election. The guest cart still tolerates unavailable storage and a failed transfer does not block login.

## Follow-up review of a997346

- Make the route declaration enforce access, parsing and the response envelope in that order. Keep the HTTP method, URL and feature action visible together.
  - Every protected handler in `apps/server/src/{users,categories,cart}/routes.ts` repeats the call to `http/request.ts:4` after authentication. Four handlers discard the parsed empty request. List handlers repeat the same unpacking. Auth alone needs the request and response for cookies.
  - `packages/domain/src/user.ts:21`, `cart.ts:55` and the delete schemas give identical input rules separate names. Login and signup forms reach through HTTP request shapes to get their validators. Keep public status and logout permissive, admin updates requiring a name and self-service updates excluding privileged fields.
  - `http/errors.ts:48` clears a session based on one error code. Only credential checks know when that side effect applies. Preserve invalid password handling, anonymous status on expired or invalid tokens, and propagation of database failures. Keep the health response separate for deployment monitors.
- Keep database queries independent of HTTP. Use public fields for projections and explicitly select sortable scalar fields. Keep the database schema compatible with existing documents.
  - `http/list.ts:5` constructs Prisma options even though only services call it. Category thumbnails are selectable composite values, unlike scalar sort keys. Both list services must count with the same filter as the page.
  - `cart/service.ts:69` normalizes product IDs in just one path, then rebuilds and filters the list of products the database already returned. Repeated quantities must add up. Only direct adds require a missing product to fail.
  - `packages/database/src/client.ts:31` dispatches reads, writes and upserts separately to enforce the active-user and password policies. Keep direct write coverage, including bulk writes, the legacy confirmation hash, and the JWT precision rule. The two image types in the catalog have identical fields.
- Give session changes one owner and the cart one representation of a product line.
  - `features/auth/api/mutations.ts:1` imports cart code while `features/cart/api/get-cart.ts:1` reaches back into auth. The session write and cart cleanup depend on ordering across the two features. A pending query can overwrite a completed transition.
  - `local-cart.ts:10` derives saved product fields twice. A transfer builds two snapshots from the same items and treats duplicate product IDs differently from the server. Retain best-effort storage, retryable transfers and additions made during a transfer.
  - `nav-bar/index.tsx:20` owns the drawer state and subscribes to the same cart as `mini-cart.tsx:29`. Keep the cart badge, trigger, loading and pending behavior together. Preserve the public add and clear hooks.
- Put responsive styling in CSS and shared UI behavior in the component that owns it.
  - `hooks/useMedia.tsx:3` duplicates breakpoints for one navbar. Two home links differ only in spacing and icon styles. Keep the 36rem change and close the mobile dialog when switching to desktop.
  - The footer and header repeat category error handling. The auth pages repeat section styling and page metadata. The user menu is the only layout that knows the logout workflow. Two routes read the redirect parameter by name. The HTML shell and route metadata compete for the title and description.
  - `components/ui/field.tsx:68` maintains an unused children override and deduplicates whole objects to display strings. Several UI primitives repeat React ref forwarding. `utils/formatters.ts:2` builds a formatter for each price then removes fractions by hand.
- Keep workspace checks and configuration aligned.
  - `apps/client/tsconfig.app.json` and `tsconfig.node.json` repeat the same bundler and strictness settings. The performance middleware measures production navigations only to discard the result. Dev and start exposed server-only variables to the client. Keep explicit per-task lists in Turbo so secrets stay scoped to server processes.
  - Running Prettier from the workspace root failed to resolve the client-only Tailwind plugin. Import it from the client configuration so both entry points resolve the same package.
  - Keep deployment URLs and black-box checks independent of application imports. Preserve startup failure and shutdown paths, bounded retries for transient requests, the rate-limit windows, the Compose primary check and the separate Prisma engine copy. No disabled tests or arbitrary sleeps were found.

### Follow-up checks

- Use one confirmed registration schema for signup and admin creation. Use neutral ID schemas for reads, updates and deletes. Keep retry guidance tied to the limiter duration.
  - Both account creation paths remembered to apply password confirmation independently. GET-specific names became misleading when reused for writes. The three rate-limit messages repeated the configured durations.
- Scope cart updates to the initiating session. Keep the navigation breakpoints, error titles and drawer behavior close to their owners.
  - An old response could cancel a new read before checking the user ID. Signing out and back in as the same account could also accept the old response.
  - The home link repeated a breakpoint in several utilities. The drawer enabled background scaling without a wrapper to scale. Removing the duplicate page metadata left fallback screens without a title.
- Reuse the full-page loading state while the router loads its first data and give the cart drawer a description.
  - Starting the built client showed that the outer Suspense boundary does not cover initial route loaders. The router reported a missing fallback and the drawer reported a missing accessible description.
- Assert public behavior and isolate the throttling test.
  - The cart tests used array positions as product identities. The redirect test bypassed query parsing, and the API tests relied on error order and exact retry copy. Keep all existing scenarios. They each detect a behavior change.

**Last updated** December 14, 2026
