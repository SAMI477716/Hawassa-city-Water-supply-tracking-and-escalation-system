"""Generate docs/remaining-fyp-implementation-plan.pdf"""
from pathlib import Path
from fpdf import FPDF

OUT = Path(__file__).with_name("remaining-fyp-implementation-plan.pdf")
NAVY = (12, 61, 66)
TEAL = (14, 107, 104)
INK = (33, 37, 41)
MUTED = (90, 98, 104)
RULE = (220, 224, 228)


class PlanPdf(FPDF):
    def header(self):
        if self.page_no() == 1:
            return
        self.set_fill_color(*NAVY)
        self.rect(0, 0, 210, 12, "F")
        self.set_font("Helvetica", "", 8)
        self.set_text_color(255, 255, 255)
        self.set_xy(16, 4)
        self.cell(0, 4, "Hawassa Water  |  Remaining FYP implementation plan  |  Chapters 1-5 gap close", align="L")
        self.set_xy(16, 4)
        self.cell(0, 4, f"{self.page_no()}", align="R")
        self.ln(14)
        self.set_text_color(*INK)

    def footer(self):
        self.set_y(-14)
        self.set_draw_color(*RULE)
        self.line(16, self.get_y(), 194, self.get_y())
        self.set_font("Helvetica", "", 8)
        self.set_text_color(*MUTED)
        self.cell(0, 8, "Not approved enterprise policy. Tracking and escalation only. No billing, WUMIS, or Head Office.", align="C")

    def cover_band(self):
        self.set_fill_color(*NAVY)
        self.rect(0, 0, 210, 62, "F")
        self.set_fill_color(*TEAL)
        self.rect(0, 62, 210, 4, "F")
        self.set_text_color(255, 255, 255)
        self.set_xy(16, 16)
        self.set_font("Helvetica", "", 11)
        self.cell(0, 6, "HAWASSA CITY WATER SUPPLY AND SEWERAGE")
        self.set_xy(16, 26)
        self.set_font("Helvetica", "B", 20)
        self.multi_cell(178, 8, "Remaining FYP implementation plan")
        self.set_xy(16, 46)
        self.set_font("Helvetica", "", 10)
        self.cell(0, 5, "Web-Based Water Supply and Sewerage Service Request Tracking and Escalation System")
        self.set_xy(16, 52)
        self.set_font("Helvetica", "", 9)
        self.cell(0, 5, "27 December 2026  |  Closes leftover FR items from Chapters 1-5")
        self.ln(18)
        self.set_text_color(*INK)

    def h1(self, text):
        self.ln(4)
        self.set_font("Helvetica", "B", 13)
        self.set_text_color(*NAVY)
        self.cell(0, 8, text)
        self.ln(9)
        self.set_draw_color(*TEAL)
        self.set_line_width(0.6)
        y = self.get_y() - 2
        self.line(16, y, 70, y)
        self.set_line_width(0.2)
        self.set_text_color(*INK)

    def h2(self, text):
        self.ln(2)
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(*TEAL)
        self.cell(0, 7, text)
        self.ln(8)
        self.set_text_color(*INK)

    def p(self, text):
        self.set_font("Helvetica", "", 10)
        self.set_text_color(*INK)
        self.multi_cell(178, 5, text)
        self.ln(2)

    def bullet(self, text, bold=""):
        x = self.get_x()
        self.set_font("Helvetica", "B", 10)
        self.cell(4, 5, "-")
        if bold:
            self.set_font("Helvetica", "B", 10)
            self.cell(self.get_string_width(bold) + 1, 5, bold)
        self.set_font("Helvetica", "", 10)
        self.multi_cell(178 - 4 - (self.get_string_width(bold) + 1 if bold else 0), 5, text)
        self.ln(0.5)

    def kv(self, key, value):
        self.set_font("Helvetica", "B", 9)
        self.set_text_color(*NAVY)
        self.cell(42, 5, key)
        self.set_font("Helvetica", "", 9)
        self.set_text_color(*INK)
        self.multi_cell(136, 5, value)

    def table(self, headers, rows, widths):
        self.set_font("Helvetica", "B", 8)
        self.set_fill_color(*NAVY)
        self.set_text_color(255, 255, 255)
        for h, w in zip(headers, widths):
            self.cell(w, 7, h, border=0, fill=True)
        self.ln()
        self.set_text_color(*INK)
        self.set_font("Helvetica", "", 8)
        fill = False
        for row in rows:
            self.set_fill_color(245, 247, 248) if fill else self.set_fill_color(255, 255, 255)
            # compute row height
            heights = []
            for cell, w in zip(row, widths):
                heights.append(self._cell_height(cell, w))
            h = max(heights)
            if self.get_y() + h > 270:
                self.add_page()
                self.set_font("Helvetica", "B", 8)
                self.set_fill_color(*NAVY)
                self.set_text_color(255, 255, 255)
                for hh, w in zip(headers, widths):
                    self.cell(w, 7, hh, border=0, fill=True)
                self.ln()
                self.set_text_color(*INK)
                self.set_font("Helvetica", "", 8)
                self.set_fill_color(245, 247, 248) if fill else self.set_fill_color(255, 255, 255)
            x, y = self.get_x(), self.get_y()
            for cell, w in zip(row, widths):
                self.rect(x, y, w, h, "F")
                self.set_xy(x + 1.2, y + 1.2)
                self.multi_cell(w - 2.4, 4, cell)
                x += w
            self.set_xy(16, y + h)
            fill = not fill
        self.ln(3)

    def _cell_height(self, text, width):
        if not text:
            return 6
        lines = self.multi_cell(width - 2.4, 4, text, dry_run=True, output="LINES")
        return max(6, len(lines) * 4 + 2.4)


def main():
    pdf = PlanPdf(format="A4", unit="mm")
    pdf.set_auto_page_break(auto=True, margin=18)
    pdf.set_left_margin(16)
    pdf.set_right_margin(16)
    pdf.add_page()
    pdf.cover_band()

    pdf.p(
        "This plan closes the leftover functional requirements from the Hawassa University final-year "
        "project document (Chapters 1-5) against the live system: citizen web, staff web (six roles), "
        "Android, ASP.NET Core API, and SQL Server. Core tracking, Clerk sign-in, walk-ins, escalations, "
        "notifications, delay rules, and CSV reports are already in production. The work below is only "
        "what the document still requires and the codebase does not fully deliver."
    )

    pdf.h2("Already delivered (not in this plan)")
    for item in [
        "FR-01/02 Clerk email identity for citizen and staff.",
        "FR-03 household onboarding (email path).",
        "FR-05 household isolation and FR-06 linked property viewing.",
        "FR-08/09/10/11/12/15/17 water requests, complaints, idempotency, references, walk-ins.",
        "FR-19/20/21 tracking, timeline visibility, information response.",
        "FR-22-30 six-role staff RBAC, lifecycle, audit, escalation.",
        "FR-31-33 notifications, dashboards, CSV export.",
        "FR-34 staff accounts, branches, and delay rules (categories still missing).",
        "FR-35 delay-rule configuration for System Admin.",
    ]:
        pdf.bullet(item)

    pdf.h2("Out of scope (PDF section 1.4.2)")
    pdf.p(
        "Billing, payments, meter reading, WUMIS, inventory, and Head Office. Returning phone-only "
        "sign-in after Telegram enrollment remains an ICT decision: this plan proves enrollment, then "
        "continues with Clerk email. Hosting stays MonsterASP + Vercel + SQL; Azure is not required."
    )

    pdf.h1("1. Remaining work packages")
    pdf.table(
        ["ID", "FYP item", "What we will build", "Exit criterion"],
        [
            [
                "WP-1",
                "FR-13 / FR-14 sewerage",
                "Add new sewerage connection, blockage/overflow, and line inspection to the catalog. Same staff lifecycle as water (CSH review, TSH assign surveyor or plumber).",
                "Citizen, walk-in, and Android can submit all three. TSH can assign field work. Cases appear in branch queues.",
            ],
            [
                "WP-2",
                "FR-34 category admin",
                "Move the catalog from a hardcoded list into SQL. System Admin can activate, deactivate, and edit labels without a code deploy.",
                "GET /catalog/categories reads SQL. Admin page can toggle a category and the citizen form updates.",
            ],
            [
                "WP-3",
                "FR-07 property claims",
                "Citizen requests to link another property. CSH and Branch Manager review. Approve creates or transfers the property; competing claims cannot both be approved.",
                "Live claim stored, reviewed, audited. Citizen Properties page is enabled. Staff claims queue is restored.",
            ],
            [
                "WP-4",
                "Evidence uploads",
                "Private file store on the API host. Stage up to 3 JPEG/PNG/PDF files (5 MiB each), bind them at case create, authorize download by household or scoped staff.",
                "A submitted case has downloadable evidence. Abandoned staged files are cleaned up.",
            ],
            [
                "WP-5",
                "FR-16 linked complaint",
                "Citizen web complaint form optional related-request field (API and Android already accept it).",
                "Stand-alone and linked complaints both submit from citizen web.",
            ],
            [
                "WP-6",
                "Telegram UC-01",
                "Server-side challenge: E.164 +251, hashed code, expiry, attempt/resend limits. Telegram Gateway when a token exists; development/test codes when it does not. After verify, bind phone and continue Clerk email.",
                "Phone page sends and verifies a code. Hosted API without a token still explains Clerk email fallback.",
            ],
            [
                "WP-7",
                "FR-04 languages",
                "Staff web EN/AM/SID chrome (nav, settings, common actions). Android locale picker and onboard locale. Notes stay as entered.",
                "Staff Settings and Android Profile can switch language. API PreferredLocale is persisted.",
            ],
            [
                "WP-8",
                "FR-18 pagination",
                "Citizen My requests uses the existing API page/pageSize/total contract.",
                "Citizen can move between pages of household cases.",
            ],
            [
                "WP-9",
                "90-day retention",
                "Scheduled purge of closed/rejected cases 90 days after resolution, plus staged-upload cleanup. Accounts and audit are not deleted.",
                "Unit tests with a fake clock. Admin can see last run. Enabled by configuration (default off on hosted SQL until ICT confirms).",
            ],
        ],
        [16, 32, 70, 60],
    )

    pdf.h1("2. Sequence")
    pdf.p(
        "Build in this order so later packages reuse the catalog and SQL migration. Do not change Clerk, "
        "role dashboards, or case status rules. Do not add Head Office."
    )
    pdf.table(
        ["Step", "Package", "Touches"],
        [
            ["1", "SQL migration + catalog seed", "API domain, EF, GET /catalog/categories"],
            ["2", "WP-1 sewerage + WP-2 admin categories", "demo-data, citizen home/form, walk-in, Android services, System Admin page"],
            ["3", "WP-5 linked complaint", "citizen CaseFormPage, AppContext"],
            ["4", "WP-3 property claims", "API, citizen Properties, staff CSH/BM queue"],
            ["5", "WP-4 evidence", "API storage, citizen/Android upload, case detail"],
            ["6", "WP-6 Telegram", "API challenges, PhoneRegisterPage"],
            ["7", "WP-8 pagination", "citizen CasesPage"],
            ["8", "WP-7 languages", "staff copy + Settings, Android strings"],
            ["9", "WP-9 retention", "hosted service, tests, admin status"],
            ["10", "Verify", "unit/integration tests, vitest, local browser flows"],
        ],
        [16, 62, 100],
    )

    pdf.h1("3. Data model")
    pdf.h2("ServiceCategory")
    pdf.p(
        "Replaces the hardcoded Catalog.All array. Seed the eight existing water/complaint codes plus three sewerage codes. "
        "Citizens and walk-ins only see active rows. System Admin may not delete a code that is already used on a case; deactivate instead."
    )
    pdf.table(
        ["Column", "Notes"],
        [
            ["Code", "Stable API value, e.g. sewerage_blockage"],
            ["Kind", "service_request or complaint"],
            ["NameEn / NameAm / NameSid", "UI labels"],
            ["DescriptionEn / Am / Sid", "Short help text"],
            ["Icon", "Citizen card icon key"],
            ["Domain", "water or sewerage (for grouping on Home)"],
            ["DefaultTaskKind", "survey, plumbing, or empty (TSH hint only)"],
            ["IsActive / SortOrder", "Admin visibility and listing order"],
        ],
        [50, 128],
    )

    pdf.h2("Sewerage catalog (FR-13)")
    pdf.table(
        ["Code", "English name", "Suggested field task"],
        [
            ["new_sewerage_connection", "New sewerage connection", "Survey"],
            ["sewerage_blockage", "Sewerage blockage / overflow", "Plumbing"],
            ["sewerage_line_inspection", "Sewerage line inspection", "Survey"],
        ],
        [52, 70, 56],
    )
    pdf.p(
        "FR-14 does not add a new role. Customer Service Head still accepts the case. Technical Service Head still assigns "
        "a Surveyor or Plumber. The default task kind is a UI hint; TSH may still choose either field role."
    )

    pdf.h2("PropertyClaim (FR-07)")
    pdf.p(
        "A household requests to link another home. Staff review is required before the property record is created or moved."
    )
    pdf.table(
        ["Column", "Notes"],
        [
            ["Reference", "CLM-{branch}-{yyMMdd}-{hex}"],
            ["HouseholdId / RequestedByAccountId", "Citizen household that filed the claim"],
            ["BranchId, Label, Address", "Proposed service location"],
            ["WaterCustomerNumber", "Optional; unique per branch when set"],
            ["Status", "pending / approved / rejected"],
            ["ReviewerId, DecisionNote, DecidedAt", "Staff decision"],
            ["ResultingPropertyId", "Set on approve"],
        ],
        [70, 108],
    )
    pdf.p(
        "Approve: if the customer number already belongs to another household, refuse with a conflict. Otherwise create "
        "the property on the claimant household. Two pending claims for the same customer number cannot both be approved. "
        "Customer Service Head and Branch Manager of that branch may decide. System Admin cannot."
    )

    pdf.h2("Attachment (evidence)")
    pdf.p(
        "Files live outside SQL in a private folder on the API host (App_Data/evidence), which MonsterASP can persist. "
        "Metadata is in SQL. Access is always through the API, never a public URL."
    )
    pdf.table(
        ["Rule", "Value"],
        [
            ["Types", "JPEG, PNG, PDF"],
            ["Size", "5 MiB each, maximum 3 files per case"],
            ["Stage", "POST /attachments, owned by uploader, unused after 24 hours are deleted"],
            ["Bind", "Case create sends attachmentIds; ids must belong to the same citizen"],
            ["Read", "Citizen if household owns the case; staff if they can view the case"],
        ],
        [32, 146],
    )

    pdf.h2("TelegramChallenge")
    pdf.table(
        ["Rule", "Value"],
        [
            ["Phone", "Normalize to E.164 Ethiopia (+251 9xx / 7xx)"],
            ["Code", "6 digits, SHA-256 hashed, 10-minute TTL"],
            ["Limits", "5 verify attempts; resend cooldown 60 seconds"],
            ["Consume", "Successful verify is one-time"],
            ["Delivery", "Telegram Gateway if Telegram:Token is set; otherwise development/test sender"],
            ["After verify", "Store phone on the account when signed in; otherwise mark enrollment and continue Clerk email"],
        ],
        [32, 146],
    )

    pdf.add_page()
    pdf.h1("4. API contract")
    pdf.table(
        ["Method", "Path", "Auth", "Purpose"],
        [
            ["GET", "/catalog/categories", "Anonymous", "Active catalog with localized names (admin sees inactive too when staff)"],
            ["GET", "/catalog/branches", "Signed in", "Active branches for claim forms"],
            ["POST/PATCH", "/staff/admin/categories", "System Admin", "Create or update a category; deactivate instead of delete"],
            ["POST", "/property-claims", "Citizen", "Submit a link request"],
            ["GET", "/property-claims", "Citizen", "Own claims"],
            ["GET", "/staff/property-claims", "CSH, Branch Manager", "Branch pending/history queue"],
            ["POST", "/staff/property-claims/{id}/decision", "CSH, Branch Manager", "approve or reject with note"],
            ["POST", "/attachments", "Citizen/staff", "Multipart stage"],
            ["GET", "/attachments/{id}", "Owner or scoped staff", "Download"],
            ["POST", "/cases", "Citizen", "Accepts relatedRequestReference and attachmentIds"],
            ["POST", "/auth/telegram/challenges", "Anonymous", "Start challenge"],
            ["POST", "/auth/telegram/challenges/{id}/verify", "Anonymous", "Consume code"],
            ["GET/POST", "/staff/admin/retention", "System Admin", "Last run summary / optional manual run"],
        ],
        [22, 68, 38, 50],
    )
    pdf.p(
        "GET /cases already returns { items, page, pageSize, total }. Citizen My requests will use page size 10. "
        "Existing case, task, escalation, and Clerk JWT behaviour does not change."
    )

    pdf.h1("5. Client changes")
    pdf.h2("Citizen web")
    for item in [
        "Home groups water and sewerage service cards.",
        "Request form lists sewerage categories from the catalog.",
        "Complaint form optional related-request dropdown of household service requests.",
        "Evidence input uploads to /attachments then submits ids.",
        "Properties: enable Link another property; show claim status.",
        "Phone registration: send code / verify / Clerk fallback.",
        "My requests: Previous / Next using API pagination.",
    ]:
        pdf.bullet(item)

    pdf.h2("Staff web")
    for item in [
        "Walk-in category list includes sewerage.",
        "Restore Property claims for CSH and Branch Manager (stop redirecting /property-claims).",
        "System Admin: Service categories page (activate, labels, sort).",
        "Settings: language EN / AM / SID, persisted with PATCH /me/preferences.",
        "Nav, settings, and common chrome use the selected language. Staff-entered notes stay as typed.",
        "TSH assignment page can preselect survey vs plumbing from DefaultTaskKind.",
        "Clerk appearance and sign-in flow are unchanged.",
    ]:
        pdf.bullet(item)

    pdf.h2("Android")
    for item in [
        "Add the three sewerage services to the picker and API maps.",
        "Language on Profile; send locale on onboard and preferences.",
        "Live attachment upload when the API is configured (demo mode stays on-device).",
        "Optional property-claim action from Profile when live.",
        "No Android visual restyle in this package.",
    ]:
        pdf.bullet(item)

    pdf.h1("6. Retention (WP-9)")
    pdf.p(
        "Configurable 90-day demo policy. Clock starts at case resolution/closure. Open cases, accounts, "
        "audit events, backups, and already-downloaded CSVs are not purged. Staged uploads unused for 24 hours "
        "use a separate cleanup. The hosted worker is off until Retention:Enabled is true so live SQL is not "
        "wiped before ICT confirms the policy. System Admin can inspect the last run. Tests inject a clock and "
        "cover just-before, exact-boundary, and just-after cutoffs."
    )

    pdf.h1("7. Telegram honesty")
    pdf.p(
        "Live Telegram SMS requires a Gateway token the hosted API does not currently have. This plan still "
        "implements the full challenge protocol (normalize, hash, expiry, attempts, consume-once) so the FYP "
        "proof exists. When Telegram:Token is set, the API calls Gateway. When it is not, Development and "
        "IntegrationTesting accept a local challenge; production returns 503 and the phone page tells the "
        "citizen to use Clerk email. Returning phone-only sign-in is not built (open ICT decision)."
    )

    pdf.h1("8. Verification")
    pdf.table(
        ["Layer", "Checks"],
        [
            ["API unit", "Category lookup, claim concurrency, attachment limits, phone normalize, retention cutoff"],
            ["API integration", "Sewerage submit, related complaint, claim approve/reject, attachment bind, telegram verify in test env, admin category toggle"],
            ["Web vitest", "Permissions include claims and categories; citizen landing still shows services"],
            ["Browser", "Citizen: sewerage apply, linked complaint, property claim, pagination, phone page. Staff: claims queue, category admin, language. Clerk still present."],
            ["Android unit", "New category maps and locale onboard payload"],
        ],
        [36, 142],
    )
    pdf.p(
        "After API publish to MonsterASP, SQL migrations run on startup. Vercel citizen and staff apps pick up "
        "frontend changes on push. Android APK is rebuilt only if this package's Android files change; the user "
        "installs it when they choose. This plan does not commit or push unless asked."
    )

    pdf.h1("9. Decisions locked for this build")
    pdf.kv("Property claims", "Un-hide. FYP FR-07 requires them; earlier hide was a demo choice.")
    pdf.kv("Sewerage workflow", "Reuse existing six-role lifecycle. No new staff role.")
    pdf.kv("Evidence store", "Local private folder on MonsterASP, not a public blob.")
    pdf.kv("Retention default", "Implemented, configuration-gated, default off on hosted SQL.")
    pdf.kv("Clerk", "Unchanged except existing appearance tokens.")
    pdf.kv("Head Office / billing", "Still excluded.")

    pdf.output(OUT)
    print(OUT)


if __name__ == "__main__":
    main()
