<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Product file integrity (truncation) checks read only head/tail via Range requests in src/lib/product-file-integrity.server.ts — large exe files do not fit worker memory; it runs in the weekly cleanup and after each product file upload.
- Product detail pages read admin-managed copy directly from the override map — this avoids stale bundled text after runtime catalog mutation.
- Owner-supplied calculators ship as scoped, bundled static entries when their formulas must remain version-controlled — this prevents runtime translation or database state from changing tax logic.
- Built-in calculator language pairs derive from STATIC_CALCULATORS; uploaded calculators share their slug across HU/EN, with round-trip tests for both — this prevents new calculators from missing language navigation.
- Header calculator menus consume the same SSR-loaded ordered catalog as the listing pages, refreshed after admin publish/delete/reorder — this keeps new uploads visible in both language menus without manual entries.
- Service subpages justify long body paragraphs (text-justify) — standalone pages like ev-konyveles / en.sole-trader-bookkeeping don't use ServicePage, so style changes must be applied to them too.
- Apply redacted product override DTOs only to the browser catalog; root beforeLoad awaits a per-router 60-second Query snapshot that admin catalog saves invalidate and product loaders refetch when a slug is missing; the server reuses only finished reads for 5 seconds and never shares in-flight promises across requests (Workers promises die with their request); download entry points ensure full overrides — this avoids navigation waterfalls without stale or failed pages.
- Page-view writes run only after successful published HTML document delivery and resolve keys from the server catalog; never expose a client-callable counter RPC, because arbitrary caller-selected keys corrupt statistics.
- Route navigation into product and service detail pages uses document delivery at the shared router boundary and after history/bfcache restoration, while same-page and uncounted navigation stays client-side — this counts internal clicks and returns without restoring a public counter RPC.
- Service view recording, navigation classification and admin reports use servicePageItems derived from the HU/EN route pairs — this keeps English service counters visible without changing their stored keys.
- English product names are read through englishProductName(): admin-created products use custom_products.name_en, bundled products use product_name_overrides with PRODUCT_NAME_EN defaults, and Hungarian names remain unchanged — this keeps every HU/EN menu, list and detail page consistent.

- The dashboard generator reads workbooks only in browser event handlers and exports self-contained HTML with the shared pure aggregation logic; no uploaded workbook data leaves the device.
- Dashboard generator routes share a bilingual component and an explicit route pair used by navigation and sitemap generation; this keeps all entry points consistent.
- All year-dependent calculators, including both flat-rate tax and KATA comparison language pairs, register one bundled version per tax year in src/lib/calculators/yearly.ts; pages pick the latest year ≤ the current Budapest year in the loader and put it in titles/texts, and admin overrides apply only if uploaded in that year or later — this switches rules at midnight on 1 January and keeps last year's version until the new one is added.
- All five dashboard reports use shared file selection and a ReportWorkspace with one sandboxed HTML preview reused for export; report-document embeds shared print/fullscreen controls with source-checked messages — this keeps outputs identical and fullscreen/print independent of configuration.
- Statement modules use local, editable account mapping and pure period aggregation; indirect cash-flow reconciliation exposes unmatched changes and requires opening balances — this prevents missing data from being presented as verified statutory statements.
- Statement demo buttons use isolated fictional, balanced annual/monthly data through the normal aggregation pipeline; only requested demo data starts pre-confirmed — real uploads still require user mapping confirmation.
- AuditXML account mapping uses TKod when populated and otherwise Kod — exporters may store real account numbers in either field.
- Public order/free-download throttles count dedicated request attempts, never private business rows; forwarded addresses are ignored — this prevents history probes.
- Checkout returns use exact shop origins, and payment summaries require stored session/environment matches before provider calls — this prevents cross-shop redirects and unrelated lookups.
- Download grants are consumed conditionally and files are streamed through the app, never redirected to storage — revocation and limits remain enforceable.
- Security handler tests run without the Start RPC transform using the dedicated Vitest config — tests must execute real handlers, not generated RPC stubs.
- Tax Matrix keeps immutable year-specific calculation sources and generates English string literals without altering numeric expressions; both language keys register in yearly.ts — prepared rules switch at Budapest New Year, and absent years retain the last prepared version.
- Tax Matrix scripts register window listeners and observers through a disposable host wrapper — leaving or remounting a calculator must not retain stale print or speech callbacks.
- Tax Matrix language navigation uses the shared header and STATIC_CALCULATORS route pairs, not an in-page switch — this keeps desktop and mobile language navigation consistent with other pages.
- Net Salary keeps immutable year-specific calculation sources and scoped browser lifecycle cleanup; auxiliary map/PDF libraries load only from bundled same-origin assets — this preserves tax rules, prevents stale listeners and avoids dependence on the source website.

- Wealth Tax uses scoped year-specific source modules and a local PDF writer; drafts remain in mount-local memory and resume through PDF import — this prevents browser persistence of asset data and external source-site dependence.
- Company Car and Salary Matrix are generated by scripts/build-company-car.ts and scripts/build-salary-matrix.ts from immutable year-specific sources via scripts/lib/calculator-build.ts; their mounts load lazily in the browser (lazyMount) while yearly.ts holds only server-rendered markup — this keeps tax rules untouched and the server bundle small.
- Salary Matrix keeps the workbook model and rules in Hungarian in both languages and translates only at display time — the rules compare model values by their Hungarian text.
- Scheduled catalog audits repair single-remedy findings themselves, sync Stripe display names in both environments and notify on warnings too; any Stripe-name listing loads product overrides first — admin-created products and renames done outside the admin UI must not go unnoticed or revert on publish.
- Scheduled endpoints accept their shared secret only in a request header (cron-auth.server.ts), never in the URL — URLs end up in access logs; the Billingo webhook alone also accepts `?secret=` because Billingo documents no custom webhook headers.
- Every product page (HU ProductDetail, EN route) renders RichProductBody: a per-slug chapter config in src/lib/product-rich-configs.ts assigns the published feature list to chapters by Hungarian title, and when none exists or buildRichContent returns null the simple layout (buildSimpleRichContent) of the same design is used; brochure screenshots live in src/lib/product-rich-images.ts — texts stay admin-managed, never land in the wrong chapter, and no page falls back to a different design.
- Monthly statistics source totals are aggregated in SQL through a service-role-only invoker RPC; read or write failures must reject closure and send a failure notice — missing data must never become a successful zero-product closure.
