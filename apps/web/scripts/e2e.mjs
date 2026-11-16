// End-to-end check of the main flows against a running production build.
//
//   npm run build:web
//   cd apps/web && BETTER_AUTH_URL=http://localhost:3001 ADMIN_EMAILS=e2e-admin@example.com npx next start -p 3001
//   npm run test:e2e
//
// It calls Server Actions the way the browser does (React's encodeReply + Next-Action header),
// using the action ids from the build manifest. Test users (e2e-*@example.com) are removed at the end.

import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
globalThis.__turbopack_require__ ??= () => ({});
globalThis.__turbopack_load__ ??= () => Promise.resolve();
const { encodeReply } = require("next/dist/compiled/react-server-dom-turbopack/client.edge");
const { neon } = require("@neondatabase/serverless");
require("dotenv").config({ path: path.resolve(import.meta.dirname, "../../../.env"), quiet: true });

const B = process.env.E2E_URL ?? "http://localhost:3001";
const sql = neon(process.env.DATABASE_URL);
const manifest = require(path.resolve(import.meta.dirname, "../.next/server/server-reference-manifest.json"));
const ids = Object.fromEntries(Object.entries(manifest.node).map(([id, v]) => [v.exportedName, id]));

const jars = {};
const cookieOf = (u) => Object.entries(jars[u] ?? {}).map(([k, v]) => `${k}=${v}`).join("; ");
function store(u, res) {
  for (const c of res.headers.getSetCookie()) {
    const [kv] = c.split(";");
    const i = kv.indexOf("=");
    jars[u] ??= {};
    const k = kv.slice(0, i), v = kv.slice(i + 1);
    if (v && !/max-age=0/i.test(c)) jars[u][k] = v;
    else delete jars[u][k];
  }
}
let fails = 0, passes = 0;
const check = (label, ok, extra = "") => {
  if (ok) passes++;
  else fails++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${!ok && extra ? "  — " + extra : ""}`);
};

async function call(u, name, args, form) {
  if (!ids[name]) throw new Error(`Unknown action ${name}`);
  const list = [...args];
  if (form) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(form)) for (const x of [].concat(v)) fd.append(k, x);
    list.push(fd);
  }
  const res = await fetch(B + "/", {
    method: "POST",
    redirect: "manual",
    body: await encodeReply(list),
    headers: { "Next-Action": ids[name], Origin: B, Accept: "text/x-component", Cookie: cookieOf(u) },
  });
  store(u, res);
  const text = await res.text();
  return {
    redirect: res.headers.get("x-action-redirect"),
    text,
    error: /"error":"((?:[^"\\]|\\.)*)"/.exec(text)?.[1] ?? (res.status >= 500 ? `HTTP ${res.status}` : undefined),
    fieldErrors: /"fieldErrors":(\{[^}]*\})/.exec(text)?.[1],
    ok: /"ok":true/.test(text),
  };
}
async function page(u, p) {
  const res = await fetch(B + p, { redirect: "manual", headers: { Cookie: cookieOf(u) } });
  store(u, res);
  return { status: res.status, location: res.headers.get("location"), html: await res.text(), headers: res.headers };
}
async function api(u, p, body) {
  const res = await fetch(B + p, { method: "POST", headers: { "Content-Type": "application/json", Origin: B, Cookie: cookieOf(u) }, body: JSON.stringify(body) });
  store(u, res);
  return res.status;
}
const idFrom = (r) => r.redirect?.match(/\/trips\/([0-9a-f-]{36})/)?.[1];
const cleanup = () => sql`delete from "user" where email like 'e2e-%@example.com'`;

const H = "host", A = "appl", C = "admin";
const tripForm = (over = {}) => ({
  visibility: "public", dateMode: "flexible", targetMonth: "", durationWindow: "weekend", title: "Berlin Weekend & Flea Market Crawl",
  destination: "Berlin, Germany", departureCity: "Poznań", budgetStyle: "low", budgetTarget: "100", currency: "EUR",
  travelStyles: ["flea_markets_vintage"], buddiesWantedMin: "1", buddiesWantedMax: "1", groupPreference: "everyone",
  vibeDescription: "Looking for an easygoing buddy.", ...over,
});

async function main() {
  await cleanup();
  const now = new Date();
  const month = new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, 1)).toISOString().slice(0, 7);

  // --- Accounts & profiles
  check("signup host", (await api(H, "/api/auth/sign-up/email", { name: "Hanna Host", email: "e2e-host@example.com", password: "TestPass123!" })) === 200);
  check("signup applicant", (await api(A, "/api/auth/sign-up/email", { name: "Ali Applicant", email: "e2e-appl@example.com", password: "TestPass123!" })) === 200);
  check("signup admin", (await api(C, "/api/auth/sign-up/email", { name: "Ada Admin", email: "e2e-admin@example.com", password: "TestPass123!" })) === 200);

  let r = await call("anon", "signUpAction", [{}], { name: "X", email: "bad", password: "1" });
  check("signup form validation incl. terms", ["name", "email", "password", "acceptTerms"].every((k) => r.fieldErrors?.includes(k)), r.fieldErrors);

  r = await page(H, "/trips");
  check("my trips without profile shows banner (no redirect)", r.status === 200 && r.html.includes("Finish setting up your profile"));

  r = await call(H, "saveProfileAction", [{}], { name: "Hanna Host", homeCity: "Poznań", country: "Germany", university: "AMU", bio: "Hi", travelStyles: ["culture_museums"], gender: "woman", instagram: "@hanna.host", whatsapp: "+48 600 111 222" });
  check("first profile save → /profile?saved=welcome", r.redirect?.startsWith("/profile?saved=welcome"), r.fieldErrors ?? r.error);
  r = await call(H, "saveProfileAction", [{}], { name: "Hanna Host", homeCity: "Poznań", country: "Germany", gender: "woman", instagram: "hanna.host", whatsapp: "+48 600 111 222" });
  check("profile update → /profile?saved=1", r.redirect?.startsWith("/profile?saved=1"), r.fieldErrors ?? r.error);
  r = await page(H, "/profile?saved=1");
  check("profile page shows saved notice, edit button, tabs", r.html.includes("Profile saved") && r.html.includes("Edit profile") && r.html.includes("Planned by me"));
  r = await call(A, "saveProfileAction", [{}], { name: "Ali Applicant", homeCity: "Poznań", country: "Türkiye", gender: "man", whatsapp: "+90 555 000 0000" });
  check("applicant profile", r.redirect?.startsWith("/profile"), r.fieldErrors ?? r.error);
  r = await call(A, "saveProfileAction", [{}], { name: "Ali", homeCity: "", country: "", instagram: "bad handle!" });
  check("profile validation", ["homeCity", "instagram"].every((k) => r.fieldErrors?.includes(k)), r.fieldErrors);

  // --- Trips
  r = await call(H, "saveTripAction", [null, {}], tripForm({ targetMonth: month }));
  const tripId = idFrom(r);
  check("create public trip", !!tripId, r.fieldErrors ?? r.error);
  r = await call(H, "saveTripAction", [null, {}], tripForm({ visibility: "private", title: "Secret Prague", destination: "Prague", targetMonth: month }));
  const privateId = idFrom(r);
  check("create private trip", !!privateId, r.fieldErrors ?? r.error);
  r = await page(A, "/explore");
  check("explore lists public, hides private", r.html.includes("Berlin Weekend &amp;") && !r.html.includes("Secret Prague"));
  r = await page(A, `/trips/${privateId}`);
  check("private trip 404 for others", r.html.includes("Trip not found"));

  // --- Trip phases: happening now, and over-but-not-marked-completed counts as past
  const iso = (offset) => new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + offset)).toISOString().slice(0, 10);
  r = await call(H, "saveTripAction", [null, {}], tripForm({ visibility: "private", title: "Ongoing Gdańsk", destination: "Gdańsk", dateMode: "exact", startDate: iso(-1), endDate: iso(1) }));
  check("create ongoing trip", !!idFrom(r), r.fieldErrors ?? r.error);
  r = await call(H, "saveTripAction", [null, {}], tripForm({ visibility: "private", title: "Finished Łódź", destination: "Łódź", dateMode: "exact", startDate: iso(-10), endDate: iso(-8) }));
  check("create finished trip", !!idFrom(r), r.fieldErrors ?? r.error);
  r = await page(H, "/trips");
  check("My Trips: Happening now section with day counter", r.html.includes("Happening now") && r.html.includes("Ongoing Gdańsk") && /Day <!-- -->2<!-- --> of <!-- -->3/.test(r.html));
  r = await page(H, "/trips?tab=past");
  check("ended trip shows under past without marking completed", r.html.includes("Finished Łódź"));
  r = await page(H, "/profile?tab=past");
  check("profile: past tab + happening now", r.html.includes("Finished Łódź") && r.html.includes("Happening now"));
  r = await page(H, "/profile");
  check("profile: upcoming excludes ongoing and past", r.html.includes("Berlin Weekend &amp;") && !/Upcoming[\s\S]*Finished Łódź[\s\S]*About me/.test(r.html.split("Happening now")[1] ?? ""));

  // --- Planner + journal
  r = await call(H, "saveActivityAction", [tripId, null, {}], { title: "Mauerpark", dayIndex: "1", startTime: "11:00", estimatedCost: "" });
  check("add activity", r.ok, r.error ?? r.fieldErrors);
  r = await call(H, "addExpenseAction", [tripId, {}], { amount: "12.5", category: "transport", description: "Bus" });
  check("add expense", r.ok, r.error ?? r.fieldErrors);
  r = await call(H, "addMemoryAction", [tripId, {}], { memoryDate: "", body: "" });
  check("memory validation", r.fieldErrors?.includes("memoryDate") && r.fieldErrors?.includes("body"), r.fieldErrors);
  const lastYear = new Date(Date.UTC(now.getFullYear() - 1, now.getMonth(), now.getDate())).toISOString().slice(0, 10);
  r = await call(H, "addMemoryAction", [tripId, {}], { memoryDate: lastYear, place: "Mauerpark", body: "Karaoke in front of 500 strangers" });
  check("add memory", r.ok, r.error ?? r.fieldErrors);
  r = await page(H, `/trips/${tripId}?tab=journal`);
  check("journal tab shows memory", r.html.includes("Karaoke in front of 500 strangers") && r.html.includes("Journal &amp; Memories"));
  r = await page(H, "/trips");
  check("On This Day shows last year's memory", r.html.includes("One Year Ago") && r.html.includes("Karaoke in front of 500 strangers"));
  r = await call(A, "addMemoryAction", [tripId, {}], { memoryDate: lastYear, body: "intruder" });
  check("non-member can't add memory", !r.ok && /not found/i.test(r.error ?? ""), r.error);

  // --- Applications + notifications
  r = await call(A, "applyAction", [tripId, {}], { message: "Hi Hanna! I'd love to come along." });
  check("apply", r.ok, r.error);
  r = await page(A, "/profile?tab=requests");
  check("profile → my requests shows pending", r.html.includes("Berlin Weekend &amp;") && r.html.includes("Pending"));
  const [app] = await sql`select id from trip_application where trip_id = ${tripId}`;
  r = await call(H, "decideApplicationAction", [app.id, true]);
  check("host accepts", r.ok, r.error);
  r = await page(A, `/trips/${tripId}?tab=buddies`);
  check("member sees host contacts", r.html.includes("hanna.host"));
  r = await page(A, `/trips/${tripId}?tab=journal`);
  check("member sees shared journal", r.html.includes("Karaoke in front of 500 strangers"));

  // --- Blocking & reporting
  r = await call(A, "reportAction", [{ userId: "x" }, {}], { reason: "" });
  check("report validation", r.fieldErrors?.includes("reason"), r.fieldErrors ?? r.error);
  const [host] = await sql`select id from "user" where email = 'e2e-host@example.com'`;
  const [appl] = await sql`select id from "user" where email = 'e2e-appl@example.com'`;
  r = await call(A, "reportAction", [{ userId: host.id, tripId }, {}], { reason: "spam", details: "Test report" });
  check("report sent", r.ok, r.error);
  r = await page(C, "/admin/reports");
  check("admin sees report", r.html.includes("Test report") && r.html.includes("Spam or scam"), "is ADMIN_EMAILS=e2e-admin@example.com set on the server?");
  r = await page(A, "/admin/reports");
  check("non-admin gets 404 on admin page", r.html.includes("could not be found") || r.status === 404);
  const [rep] = await sql`select id from report where target_user_id = ${host.id}`;
  r = await call(C, "resolveReportAction", [rep.id]);
  check("admin resolves report", r.ok && (await sql`select status from report where id = ${rep.id}`)[0].status === "resolved", r.error);

  r = await call(H, "saveTripAction", [null, {}], tripForm({ title: "Vienna Coffee Walk", destination: "Vienna", targetMonth: month }));
  const viennaId = idFrom(r);
  r = await call(A, "blockUserAction", [host.id]);
  check("block user", r.ok, r.error);
  r = await page(A, "/explore");
  check("blocked host's trips hidden in explore", !r.html.includes("Vienna Coffee Walk"));
  r = await page(A, `/trips/${viennaId}`);
  check("blocked host's trip page 404", r.html.includes("Trip not found"));
  r = await call(A, "applyAction", [viennaId, {}], { message: "Trying to apply while blocked." });
  check("can't apply to blocked host", /not found/i.test(r.error ?? ""), r.error);
  r = await page(H, `/users/${appl.id}`);
  check("blocked person can't see blocker's profile", r.html.includes("could not be found") || r.status === 404);
  r = await page(A, "/settings");
  check("settings lists blocked user", r.html.includes("Hanna Host") && r.html.includes("Unblock"));
  r = await call(A, "unblockUserAction", [host.id]);
  r = await page(A, "/explore");
  check("unblock restores visibility", r.html.includes("Vienna Coffee Walk"));

  // --- Password reset & change
  r = await call("anon", "forgotPasswordAction", [{}], { email: "e2e-appl@example.com" });
  check("forgot password responds", /If an account exists/.test(r.text), r.error);
  const [ver] = await sql`select identifier from verification where value = ${appl.id} and identifier like 'reset-password:%' order by created_at desc limit 1`;
  check("reset token created", !!ver);
  const token = ver?.identifier.split(":")[1];
  r = await call("anon", "resetPasswordAction", [{}], { token, password: "NewPass456!", confirmPassword: "nope" });
  check("reset validation (mismatch)", r.fieldErrors?.includes("confirmPassword"), r.fieldErrors);
  r = await call("anon", "resetPasswordAction", [{}], { token, password: "NewPass456!", confirmPassword: "NewPass456!" });
  check("reset password → /login?reset=1", r.redirect?.startsWith("/login?reset=1"), r.error ?? r.fieldErrors);
  check("old password rejected", (await api("tmp1", "/api/auth/sign-in/email", { email: "e2e-appl@example.com", password: "TestPass123!" })) === 401);
  check("new password works", (await api(A, "/api/auth/sign-in/email", { email: "e2e-appl@example.com", password: "NewPass456!" })) === 200);
  r = await call(A, "changePasswordAction", [{}], { currentPassword: "wrong", password: "Another789!", confirmPassword: "Another789!" });
  check("change password: wrong current", r.fieldErrors?.includes("currentPassword"), r.fieldErrors ?? r.error);
  r = await call(A, "changePasswordAction", [{}], { currentPassword: "NewPass456!", password: "Another789!", confirmPassword: "Another789!" });
  check("change password", r.ok, r.error ?? r.fieldErrors);

  // --- Pages & data
  r = await page("anon", "/privacy");
  check("privacy page public", r.status === 200 && r.html.includes("Privacy Policy"));
  r = await page("anon", "/terms");
  check("terms page public", r.status === 200 && r.html.includes("Terms of Use"));
  r = await page("anon", "/forgot-password");
  check("forgot password page", r.status === 200);
  r = await page(H, "/api/me/export");
  const exported = JSON.parse(r.html);
  check("data export JSON", r.headers.get("content-disposition")?.includes("attachment") && exported.account.email === "e2e-host@example.com" && exported.trips.length >= 2 && exported.memories.length === 1);
  r = await fetch(B + "/api/uploads", { method: "POST", body: new FormData(), headers: { Cookie: cookieOf(H) } });
  check("uploads route answers (503 without R2, 400 without file)", [400, 503].includes(r.status), String(r.status));
  r = await page("anon", "/api/media/avatars/x.jpg");
  check("media requires login", r.status === 401);

  // --- Delete account
  r = await call(H, "deleteAccountAction", [{}], { password: "wrong" });
  check("delete account: wrong password", /wrong password/i.test(r.error ?? ""), r.error);
  r = await call(H, "deleteAccountAction", [{}], { password: "TestPass123!" });
  check("delete account", r.redirect?.startsWith("/?deleted=1") && (await sql`select count(*)::int n from "user" where email = 'e2e-host@example.com'`)[0].n === 0, r.error);
  check("hosted trips deleted with account", (await sql`select count(*)::int n from trip where id = ${tripId}`)[0].n === 0);

  console.log(`\n${passes} passed, ${fails} failed`);
}

try {
  await main();
} finally {
  await cleanup();
}
process.exit(fails ? 1 : 0);
