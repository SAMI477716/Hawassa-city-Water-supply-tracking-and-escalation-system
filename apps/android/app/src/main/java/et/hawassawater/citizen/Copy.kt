package et.hawassawater.citizen

import androidx.compose.runtime.staticCompositionLocalOf

internal val LocalCopy = staticCompositionLocalOf { copyFor("en") }

class AppCopy(private val locale: String, private val table: Map<String, String>) {
    val navHome get() = g("navHome")
    val navRequests get() = g("navRequests")
    val navInbox get() = g("navInbox")
    val navProfile get() = g("navProfile")
    val homeSubtitle get() = g("homeSubtitle")
    val homeNewService get() = g("homeNewService")
    val homeComplaint get() = g("homeComplaint")
    val homeTrack get() = g("homeTrack")
    val ourServices get() = g("ourServices")
    val recent get() = g("recent")
    val viewAll get() = g("viewAll")
    val needHelp get() = g("needHelp")
    val connected get() = g("connected")
    val demoWorkspace get() = g("demoWorkspace")
    val requestsTitle get() = g("requestsTitle")
    val requestsSub get() = g("requestsSub")
    val searchPlaceholder get() = g("searchPlaceholder")
    val filterAll get() = g("filterAll")
    val filterServices get() = g("filterServices")
    val filterComplaints get() = g("filterComplaints")
    val emptyTitle get() = g("emptyTitle")
    val emptyBody get() = g("emptyBody")
    val emptyMatchTitle get() = g("emptyMatchTitle")
    val emptyMatchBody get() = g("emptyMatchBody")
    val newServiceRequest get() = g("newServiceRequest")
    val submitComplaint get() = g("submitComplaint")
    val clearFilters get() = g("clearFilters")
    val trackComplaint get() = g("trackComplaint")
    val trackRequest get() = g("trackRequest")
    val trackComplaintBtn get() = g("trackComplaintBtn")
    val trackRequestBtn get() = g("trackRequestBtn")
    val progress get() = g("progress")
    val stepSubmitted get() = g("stepSubmitted")
    val stepInReview get() = g("stepInReview")
    val stepInProgress get() = g("stepInProgress")
    val stepCompleted get() = g("stepCompleted")
    val stepInfoNeeded get() = g("stepInfoNeeded")
    val stepResolution get() = g("stepResolution")
    val stepDelivery get() = g("stepDelivery")
    val latestUpdate get() = g("latestUpdate")
    val yourDescription get() = g("yourDescription")
    val noLinked get() = g("noLinked")
    val provideInformation get() = g("provideInformation")
    val backToRequests get() = g("backToRequests")
    val followUpEscalate get() = g("followUpEscalate")
    val viewNotifications get() = g("viewNotifications")
    val notificationsTitle get() = g("notificationsTitle")
    val profileTitle get() = g("profileTitle")
    val citizenAccount get() = g("citizenAccount")
    val hawassaCity get() = g("hawassaCity")
    val email get() = g("email")
    val phoneNumber get() = g("phoneNumber")
    val serviceLocation get() = g("serviceLocation")
    val manageInAccount get() = g("manageInAccount")
    val addPhone get() = g("addPhone")
    val addLocation get() = g("addLocation")
    val language get() = g("language")
    val settings get() = g("settings")
    val appearance get() = g("appearance")
    val themeLight get() = g("themeLight")
    val themeDark get() = g("themeDark")
    val themeSystem get() = g("themeSystem")
    val markAsRead get() = g("markAsRead")
    val markAllRead get() = g("markAllRead")
    val editProfile get() = g("editProfile")
    val accountSecurity get() = g("accountSecurity")
    val logout get() = g("logout")
    val signingOut get() = g("signingOut")
    val logoutConfirmTitle get() = g("logoutConfirmTitle")
    val logoutConfirmBody get() = g("logoutConfirmBody")
    val cancel get() = g("cancel")
    val privacyNote get() = g("privacyNote")
    val accountTitle get() = g("accountTitle")
    val requestSubmitted get() = g("requestSubmitted")
    val complaintReceived get() = g("complaintReceived")
    val requestSavedBody get() = g("requestSavedBody")
    val complaintThanksBody get() = g("complaintThanksBody")
    val yourReference get() = g("yourReference")
    val confirmLive get() = g("confirmLive")
    val confirmDemo get() = g("confirmDemo")
    val followUpSent get() = g("followUpSent")
    val escalationRequested get() = g("escalationRequested")
    val informationSent get() = g("informationSent")
    val demoSavedSnackbar get() = g("demoSavedSnackbar")
    val chooseTitle get() = g("chooseTitle")
    val chooseHeading get() = g("chooseHeading")
    val chooseSub get() = g("chooseSub")
    val continueBtn get() = g("continueBtn")
    val complaintInstead get() = g("complaintInstead")
    val submitComplaintTitle get() = g("submitComplaintTitle")
    val serviceRequestTitle get() = g("serviceRequestTitle")
    val sending get() = g("sending")
    val submitRequest get() = g("submitRequest")
    val complaintRefNote get() = g("complaintRefNote")
    val serviceRefNote get() = g("serviceRefNote")
    val complaintListen get() = g("complaintListen")
    val requestWater get() = g("requestWater")
    val complaintListenSub get() = g("complaintListenSub")
    val requestWaterSub get() = g("requestWaterSub")
    val noProperty get() = g("noProperty")
    val checkFields get() = g("checkFields")
    val complaintCategory get() = g("complaintCategory")
    val linkExisting get() = g("linkExisting")
    val noneLinked get() = g("noneLinked")
    val serviceType get() = g("serviceType")
    val accountNumber get() = g("accountNumber")
    val accountHint get() = g("accountHint")
    val serviceLocationStar get() = g("serviceLocationStar")
    val propertyStar get() = g("propertyStar")
    val descriptionStar get() = g("descriptionStar")
    val describeNeed get() = g("describeNeed")
    val explainHappened get() = g("explainHappened")
    val attachmentOptional get() = g("attachmentOptional")
    val addFile get() = g("addFile")
    val checkingFile get() = g("checkingFile")
    val fileHint get() = g("fileHint")
    val selectedDemo get() = g("selectedDemo")
    val selectedLive get() = g("selectedLive")
    val removeAttachment get() = g("removeAttachment")
    val complaintBillingNote get() = g("complaintBillingNote")
    val serviceRequiredNote get() = g("serviceRequiredNote")
    val enterLocation get() = g("enterLocation")
    val propertyRequired get() = g("propertyRequired")
    val followUpTitle get() = g("followUpTitle")
    val askUpdate get() = g("askUpdate")
    val escalationOpen get() = g("escalationOpen")
    val followUpHint get() = g("followUpHint")
    val reason get() = g("reason")
    val messageStar get() = g("messageStar")
    val messageMin get() = g("messageMin")
    val whenEscalate get() = g("whenEscalate")
    val whenEscalateBody get() = g("whenEscalateBody")
    val sendFollowUp get() = g("sendFollowUp")
    val requestEscalation get() = g("requestEscalation")
    val provideTitle get() = g("provideTitle")
    val aLittleMore get() = g("aLittleMore")
    val yourMessage get() = g("yourMessage")
    val sendInformation get() = g("sendInformation")
    val infoLive get() = g("infoLive")
    val infoDemo get() = g("infoDemo")
    val editProfileTitle get() = g("editProfileTitle")
    val keepDetails get() = g("keepDetails")
    val fullName get() = g("fullName")
    val subcity get() = g("subcity")
    val enterName get() = g("enterName")
    val validPhone get() = g("validPhone")
    val profileNote get() = g("profileNote")
    val saveChanges get() = g("saveChanges")
    val onboardTitle get() = g("onboardTitle")
    val onboardSub get() = g("onboardSub")
    val tryAgain get() = g("tryAgain")
    val couldntLoad get() = g("couldntLoad")
    val properties get() = g("properties")
    val propertiesSub get() = g("propertiesSub")
    val linkProperty get() = g("linkProperty")
    val noPropertiesTitle get() = g("noPropertiesTitle")
    val noPropertiesBody get() = g("noPropertiesBody")
    val claimFormTitle get() = g("claimFormTitle")
    val claimFormSub get() = g("claimFormSub")
    val liveRequired get() = g("liveRequired")
    val claimLabel get() = g("claimLabel")
    val claimAddress get() = g("claimAddress")
    val claimBranch get() = g("claimBranch")
    val claimCustomer get() = g("claimCustomer")
    val claimNote get() = g("claimNote")
    val submitClaim get() = g("submitClaim")
    val yourClaims get() = g("yourClaims")
    val claimPending get() = g("claimPending")
    val claimApproved get() = g("claimApproved")
    val claimRejected get() = g("claimRejected")
    val verified get() = g("verified")
    val homeNoProperty get() = g("homeNoProperty")
    val followUpLiveHint get() = g("followUpLiveHint")
    val followUpDemoHint get() = g("followUpDemoHint")
    val backToHome get() = g("backToHome")
    val needMoreDefault get() = g("needMoreDefault")
    val claimLabelError get() = g("claimLabelError")
    val claimAddressError get() = g("claimAddressError")
    val claimBranchError get() = g("claimBranchError")
    val customerNumber get() = g("customerNumber")
    val notAssigned get() = g("notAssigned")
    val locationHint get() = g("locationHint")
    val infoMessageMin get() = g("infoMessageMin")
    val followUpPlaceholder get() = g("followUpPlaceholder")
    val infoPlaceholder get() = g("infoPlaceholder")
    val emailReadonly get() = g("emailReadonly")
    val phonePlaceholder get() = g("phonePlaceholder")
    val locationPlaceholder get() = g("locationPlaceholder")
    val namePlaceholder get() = g("namePlaceholder")
    val claimLabelHint get() = g("claimLabelHint")
    val claimAddressHint get() = g("claimAddressHint")
    val claimCustomerHint get() = g("claimCustomerHint")
    val loadClaimsError get() = g("loadClaimsError")
    val submitClaimError get() = g("submitClaimError")
    val followUpError get() = g("followUpError")
    val informationError get() = g("informationError")
    val submitCaseError get() = g("submitCaseError")
    val uploadError get() = g("uploadError")
    val messageAddedPrefix get() = g("messageAddedPrefix")
    val openNotifications get() = g("openNotifications")
    val back get() = g("back")
    val statusReview get() = g("statusReview")
    val statusInfo get() = g("statusInfo")
    val statusDone get() = g("statusDone")
    val stepReviewDetail get() = g("stepReviewDetail")
    val stepInProgressDetail get() = g("stepInProgressDetail")
    val stepCompletedDetail get() = g("stepCompletedDetail")
    val stepInfoDetail get() = g("stepInfoDetail")
    val stepNextDetail get() = g("stepNextDetail")
    val requestReceivedDetail get() = g("requestReceivedDetail")
    val complaintReceivedDetail get() = g("complaintReceivedDetail")
    val workStartedDetail get() = g("workStartedDetail")

    fun hello(name: String) = g("hello").replace("{name}", name)
    fun submittedOn(date: String) = g("submittedOn").replace("{date}", date)
    fun unreadLine(count: Int) = g("unreadLine").replace("{count}", count.toString())
    fun describeMin(n: Int) = g("describeMin").replace("{n}", n.toString())
    fun selectedLine(name: String) = name + g("selectedSuffix")
    fun linkedRequest(ref: String) = g("linkedRequest").replace("{ref}", ref)
    fun attachmentLine(name: String) = g("attachmentLine").replace("{name}", name)
    fun messageAdded(ref: String) = g("messageAdded").replace("{ref}", ref)
    fun category(english: String) = CATEGORIES[locale]?.get(english) ?: english
    fun serviceHelp(english: String) = HELP[locale]?.get(english) ?: HELP.getValue("en")[english].orEmpty()
    fun status(status: CaseStatus) = when (status) {
        CaseStatus.Review -> statusReview
        CaseStatus.NeedsInformation -> statusInfo
        CaseStatus.Completed -> statusDone
    }
    fun apiUpdate(code: String) = API[locale]?.get(code) ?: API.getValue("en")[code] ?: statusUpdate(code)
    fun claimStatus(status: String) = when (status) {
        "approved" -> claimApproved
        "rejected" -> claimRejected
        else -> claimPending
    }
    fun notAssignedNumber() = "${customerNumber}: $notAssigned"
    fun assignedNumber(value: String) = "${customerNumber}: $value"

    private fun g(key: String) = table[key] ?: EN[key] ?: key
}

internal fun copyFor(locale: String): AppCopy {
    val key = if (locale == "am" || locale == "sid") locale else "en"
    return AppCopy(key, TABLES.getValue(key))
}

private val EN = mapOf(
    "navHome" to "Home",
    "navRequests" to "My Requests",
    "navInbox" to "Notifications",
    "navProfile" to "Profile",
    "hello" to "Hello, {name}",
    "homeSubtitle" to "How can we help you today?",
    "homeNewService" to "New Service\nRequest",
    "homeComplaint" to "Submit\nComplaint",
    "homeTrack" to "Track\nRequest",
    "ourServices" to "Our services",
    "recent" to "Recent requests",
    "viewAll" to "View all",
    "needHelp" to "Need help? Contact the water service office.",
    "connected" to "Connected to Hawassa Water",
    "demoWorkspace" to "Demo workspace · Saved on this device",
    "requestsTitle" to "My Requests",
    "requestsSub" to "Your service requests and complaints, together.",
    "searchPlaceholder" to "Search by reference or category",
    "filterAll" to "All",
    "filterServices" to "Services",
    "filterComplaints" to "Complaints",
    "emptyTitle" to "No submissions yet",
    "emptyBody" to "Your requests and complaints will appear here.\nStart with the service you need.",
    "emptyMatchTitle" to "No matching requests",
    "emptyMatchBody" to "Try a different reference, category or filter.",
    "newServiceRequest" to "New Service Request",
    "submitComplaint" to "Submit Complaint",
    "clearFilters" to "Clear filters",
    "trackComplaint" to "Track complaint",
    "trackRequest" to "Track request",
    "trackComplaintBtn" to "Track Complaint",
    "trackRequestBtn" to "Track Request",
    "progress" to "Progress",
    "stepSubmitted" to "Submitted",
    "stepInReview" to "In review",
    "stepInProgress" to "In progress",
    "stepCompleted" to "Completed",
    "stepInfoNeeded" to "Information needed",
    "stepResolution" to "Resolution",
    "stepDelivery" to "Service delivery",
    "latestUpdate" to "Latest update",
    "yourDescription" to "Your description",
    "noLinked" to "No existing service request linked.",
    "provideInformation" to "Provide Information",
    "backToRequests" to "Back to My Requests",
    "followUpEscalate" to "Follow up / Escalate",
    "viewNotifications" to "View Notifications",
    "notificationsTitle" to "Notifications",
    "profileTitle" to "Profile",
    "citizenAccount" to "CITIZEN ACCOUNT",
    "hawassaCity" to "Hawassa City, Ethiopia",
    "email" to "Email",
    "phoneNumber" to "Phone number",
    "serviceLocation" to "Service location",
    "manageInAccount" to "Manage in Account & security",
    "addPhone" to "Add your phone number",
    "addLocation" to "Add your service location",
    "language" to "Language",
    "settings" to "Settings",
    "appearance" to "Appearance",
    "themeLight" to "Light",
    "themeDark" to "Dark",
    "themeSystem" to "System",
    "markAsRead" to "Mark as read",
    "markAllRead" to "Mark all as read",
    "editProfile" to "Edit profile",
    "accountSecurity" to "Account & security",
    "logout" to "Logout",
    "signingOut" to "Signing out…",
    "logoutConfirmTitle" to "Logout?",
    "logoutConfirmBody" to "Your saved demo requests stay on this device. Unsaved drafts will be cleared.",
    "cancel" to "Cancel",
    "privacyNote" to "Only you can access your requests and complaints.\nHawassa Water · Citizen services",
    "accountTitle" to "Account & security",
    "requestSubmitted" to "Request submitted",
    "complaintReceived" to "Complaint received",
    "requestSavedBody" to "Your service request has been saved.\nYou can follow this submission at any time.",
    "complaintThanksBody" to "Thank you for reporting the issue.\nYou can follow this submission at any time.",
    "yourReference" to "YOUR REFERENCE NUMBER",
    "confirmLive" to "A confirmation is available in Notifications.",
    "confirmDemo" to "A confirmation is available in Notifications.\nThis demo is saved on your device; nothing has been sent to the water office.",
    "followUpSent" to "Follow-up sent",
    "escalationRequested" to "Escalation requested",
    "informationSent" to "Information sent",
    "demoSavedSnackbar" to "Demo contact details saved on this device.",
    "chooseTitle" to "New service request",
    "chooseHeading" to "How can we help?",
    "chooseSub" to "Choose the water service you need.\nYou can review the details before sending.",
    "continueBtn" to "Continue",
    "complaintInstead" to "Have a service issue instead?\nUse Submit Complaint from Home.",
    "submitComplaintTitle" to "Submit complaint",
    "serviceRequestTitle" to "Service request",
    "sending" to "Sending…",
    "submitRequest" to "Submit Request",
    "complaintRefNote" to "Your complaint gets its own reference number.",
    "serviceRefNote" to "You will receive a unique reference number.",
    "complaintListen" to "We're here to listen",
    "requestWater" to "Request a water service",
    "complaintListenSub" to "You do not need an existing service request.",
    "requestWaterSub" to "Your contact details come from your profile.",
    "noProperty" to "No water-service property is linked to your household yet. Ask the branch to link a property before submitting.",
    "checkFields" to "Check the highlighted fields to continue.",
    "complaintCategory" to "Complaint category *",
    "linkExisting" to "Link an existing request (optional)",
    "noneLinked" to "None — submit as a new complaint",
    "serviceType" to "Service type *",
    "accountNumber" to "Customer / account number (if applicable)",
    "accountHint" to "Not required for a new connection",
    "serviceLocationStar" to "Service location *",
    "propertyStar" to "Property *",
    "descriptionStar" to "Description *",
    "describeNeed" to "Describe the service you need",
    "explainHappened" to "Explain what happened",
    "attachmentOptional" to "Supporting attachment (optional)",
    "addFile" to "Add photo or document",
    "checkingFile" to "Checking attachment…",
    "fileHint" to "JPG, PNG or PDF · Maximum 5 MB",
    "selectedDemo" to "Selected for this device-local demo",
    "selectedLive" to "This file will be uploaded with your request",
    "removeAttachment" to "Remove attachment",
    "complaintBillingNote" to "Meter-reading and payment issues are reported here. No readings or payments are managed in the app.",
    "serviceRequiredNote" to "Required fields are marked *. No payment is collected in this app.",
    "enterLocation" to "Enter the service location.",
    "propertyRequired" to "A linked household property is required.",
    "followUpTitle" to "Follow up / Escalate",
    "askUpdate" to "Ask for an update",
    "escalationOpen" to "An escalation is already open for this request. You can still add a follow-up.",
    "followUpHint" to "An update was expected for this request. You can send a follow-up or ask for escalation.",
    "reason" to "Reason",
    "messageStar" to "Message *",
    "messageMin" to "Enter a message of at least 10 characters.",
    "whenEscalate" to "When should I escalate?",
    "whenEscalateBody" to "If the expected update date has passed and you still need help, request a further review. You can track the outcome here.",
    "sendFollowUp" to "Send Follow-up",
    "requestEscalation" to "Request Escalation",
    "provideTitle" to "Provide information",
    "aLittleMore" to "A little more detail",
    "yourMessage" to "Your message *",
    "sendInformation" to "Send Information",
    "infoLive" to "Your response will be added to this request's updates. Attachments on this screen stay on the device.",
    "infoDemo" to "Your response will be added to this demo request's updates.",
    "editProfileTitle" to "Edit profile",
    "keepDetails" to "Keep your details up to date",
    "fullName" to "Full Name *",
    "subcity" to "Sub-city / Kebele",
    "enterName" to "Enter your name.",
    "validPhone" to "Enter a valid phone number.",
    "profileNote" to "Updating your contact profile does not change the location of requests already submitted. Manage your verified email and password in Account & security.",
    "saveChanges" to "Save Changes",
    "onboardTitle" to "Finish your citizen account",
    "onboardSub" to "Your Hawassa Water household will be linked to this sign-in.",
    "tryAgain" to "Try Again",
    "couldntLoad" to "Couldn't load your requests",
    "properties" to "Your properties",
    "propertiesSub" to "One household account can manage multiple linked homes.",
    "linkProperty" to "Link another property",
    "noPropertiesTitle" to "No linked properties yet",
    "noPropertiesBody" to "Ask your Hawassa Water branch to link a water-service property to your household, or submit a claim below.",
    "claimFormTitle" to "Request a property link",
    "claimFormSub" to "Customer Service Head or Branch Manager reviews this before the home is added.",
    "liveRequired" to "Live API required to store a property claim.",
    "claimLabel" to "Label *",
    "claimAddress" to "Address *",
    "claimBranch" to "Branch *",
    "claimCustomer" to "Water customer number (optional)",
    "claimNote" to "Note for staff",
    "submitClaim" to "Submit claim",
    "yourClaims" to "Your claims",
    "claimPending" to "Pending",
    "claimApproved" to "Approved",
    "claimRejected" to "Rejected",
    "verified" to "Verified",
    "homeNoProperty" to "No property linked yet. Open Your properties in Profile to request a link.",
    "followUpLiveHint" to "You can send a follow-up or ask for escalation.",
    "followUpDemoHint" to "The expected update date has passed.\nYou may follow up or request escalation.",
    "backToHome" to "Back to Home",
    "needMoreDefault" to "Please provide the requested details so the review can continue.",
    "claimLabelError" to "Enter a short property label.",
    "claimAddressError" to "Enter the property address (at least 8 characters).",
    "claimBranchError" to "Choose a Hawassa Water branch.",
    "customerNumber" to "Customer number",
    "notAssigned" to "Not assigned",
    "locationHint" to "Sub-city, kebele and nearby landmark",
    "infoMessageMin" to "Enter at least 10 characters.",
    "followUpPlaceholder" to "Please share an update on my request…",
    "infoPlaceholder" to "Add the details requested by the service office",
    "emailReadonly" to "Email",
    "phonePlaceholder" to "+251 9XX XXX XXX",
    "locationPlaceholder" to "Tabor · Kebele 05",
    "namePlaceholder" to "Enter your full name",
    "claimLabelHint" to "Family shop",
    "claimAddressHint" to "Kebele, landmark",
    "claimCustomerHint" to "DO-10482",
    "loadClaimsError" to "Unable to load property claims.",
    "submitClaimError" to "Unable to submit this claim.",
    "followUpError" to "Unable to send this follow-up.",
    "informationError" to "Unable to send this information.",
    "submitCaseError" to "Unable to submit this request.",
    "uploadError" to "Unable to upload this file.",
    "messageAddedPrefix" to "Your message has been added to\n",
    "openNotifications" to "Open notifications",
    "back" to "Back",
    "statusReview" to "In review",
    "statusInfo" to "Information needed",
    "statusDone" to "Completed",
    "stepReviewDetail" to "Your submission is being reviewed.",
    "stepInProgressDetail" to "Service work started.",
    "stepCompletedDetail" to "Your service has been completed.",
    "stepInfoDetail" to "We need a little more detail to continue.",
    "stepNextDetail" to "We'll notify you of the next step.",
    "requestReceivedDetail" to "Your request was received.",
    "complaintReceivedDetail" to "Your complaint was received.",
    "workStartedDetail" to "Service work started.",
    "selectedSuffix" to " selected",
    "submittedOn" to "Submitted {date}",
    "unreadLine" to "{count} unread · Updates about your submissions",
    "describeMin" to "Describe what happened (at least {n} characters).",
    "linkedRequest" to "Linked request: {ref}",
    "attachmentLine" to "Attachment: {name}",
    "messageAdded" to "Your message has been added to\n{ref}.",
)

private val AM = mapOf(
    "navHome" to "መነሻ",
    "navRequests" to "የእኔ ጥያቄዎች",
    "navInbox" to "ማሳወቂያዎች",
    "navProfile" to "መገለጫ",
    "hello" to "ሰላም፣ {name}",
    "homeSubtitle" to "ዛሬ እንዴት ልንረዳዎ?",
    "homeNewService" to "አዲስ የአገልግሎት\nጥያቄ",
    "homeComplaint" to "ቅሬታ\nያቅርቡ",
    "homeTrack" to "ጥያቄ\nይከታተሉ",
    "ourServices" to "አገልግሎቶቻችን",
    "recent" to "የቅርብ ጊዜ ጥያቄዎች",
    "viewAll" to "ሁሉንም ይመልከቱ",
    "needHelp" to "እርዳታ ይፈልጋሉ? የውሃ አገልግሎት ቢሮ ያግኙ።",
    "connected" to "ከሀዋሳ ውሃ ጋር ተገናኝቷል",
    "demoWorkspace" to "የሙከራ ቦታ · በዚህ መሣሪያ ተቀምጧል",
    "requestsTitle" to "የእኔ ጥያቄዎች",
    "requestsSub" to "የአገልግሎት ጥያቄዎችዎ እና ቅሬታዎችዎ በአንድ ቦታ።",
    "searchPlaceholder" to "በማጣቀሻ ወይም በምድብ ይፈልጉ",
    "filterAll" to "ሁሉም",
    "filterServices" to "አገልግሎቶች",
    "filterComplaints" to "ቅሬታዎች",
    "emptyTitle" to "እስካሁን ጥያቄ የለም",
    "emptyBody" to "ጥያቄዎችዎ እና ቅሬታዎችዎ እዚህ ይታያሉ።\nበሚፈልጉት አገልግሎት ይጀምሩ።",
    "emptyMatchTitle" to "የሚዛመድ ጥያቄ የለም",
    "emptyMatchBody" to "ሌላ ማጣቀሻ፣ ምድብ ወይም ማጣሪያ ይሞክሩ።",
    "newServiceRequest" to "አዲስ የአገልግሎት ጥያቄ",
    "submitComplaint" to "ቅሬታ ያቅርቡ",
    "clearFilters" to "ማጣሪያዎችን አጽዳ",
    "trackComplaint" to "ቅሬታ ይከታተሉ",
    "trackRequest" to "ጥያቄ ይከታተሉ",
    "trackComplaintBtn" to "ቅሬታ ይከታተሉ",
    "trackRequestBtn" to "ጥያቄ ይከታተሉ",
    "progress" to "ሂደት",
    "stepSubmitted" to "ቀርቧል",
    "stepInReview" to "በግምገማ ላይ",
    "stepInProgress" to "በሂደት ላይ",
    "stepCompleted" to "ተጠናቋል",
    "stepInfoNeeded" to "መረጃ ያስፈልጋል",
    "stepResolution" to "መፍትሄ",
    "stepDelivery" to "አገልግሎት መስጠት",
    "latestUpdate" to "የቅርብ ዝመና",
    "yourDescription" to "መግለጫዎ",
    "noLinked" to "ምንም የተገናኘ የአገልግሎት ጥያቄ የለም።",
    "provideInformation" to "መረጃ ያቅርቡ",
    "backToRequests" to "ወደ ጥያቄዎች ተመለስ",
    "followUpEscalate" to "ክትትል / ማሳደግ",
    "viewNotifications" to "ማሳወቂያዎችን ይመልከቱ",
    "notificationsTitle" to "ማሳወቂያዎች",
    "profileTitle" to "መገለጫ",
    "citizenAccount" to "የዜጋ መለያ",
    "hawassaCity" to "ሀዋሳ ከተማ፣ ኢትዮጵያ",
    "email" to "ኢሜይል",
    "phoneNumber" to "ስልክ ቁጥር",
    "serviceLocation" to "የአገልግሎት ቦታ",
    "manageInAccount" to "በመለያ እና ደህንነት ያስተዳድሩ",
    "addPhone" to "ስልክ ቁጥርዎን ያክሉ",
    "addLocation" to "የአገልግሎት ቦታዎን ያክሉ",
    "language" to "ቋንቋ",
    "settings" to "ቅንብሮች",
    "appearance" to "ገጽታ",
    "themeLight" to "ብሩህ",
    "themeDark" to "ጨለማ",
    "themeSystem" to "የስርዓት",
    "markAsRead" to "እንደተነበበ ምልክት አድርግ",
    "markAllRead" to "ሁሉንም እንደተነበበ ምልክት አድርግ",
    "editProfile" to "መገለጫ ያርትዑ",
    "accountSecurity" to "መለያ እና ደህንነት",
    "logout" to "ውጣ",
    "signingOut" to "በመውጣት ላይ…",
    "logoutConfirmTitle" to "ይውጡ?",
    "logoutConfirmBody" to "የተቀመጡ የሙከራ ጥያቄዎች በመሣሪያው ይቀራሉ። ያልተቀመጡ ረቂቆች ይጠፋሉ።",
    "cancel" to "ሰርዝ",
    "privacyNote" to "ጥያቄዎችዎን እና ቅሬታዎችዎን እርስዎ ብቻ ያያሉ።\nሀዋሳ ውሃ · የዜጎች አገልግሎት",
    "accountTitle" to "መለያ እና ደህንነት",
    "requestSubmitted" to "ጥያቄ ቀርቧል",
    "complaintReceived" to "ቅሬታ ደርሷል",
    "requestSavedBody" to "የአገልግሎት ጥያቄዎ ተቀምጧል።\nበማንኛውም ጊዜ መከታተል ይችላሉ።",
    "complaintThanksBody" to "ችግሩን ስለገለጹ እናመሰግናለን።\nበማንኛውም ጊዜ መከታተል ይችላሉ።",
    "yourReference" to "የማጣቀሻ ቁጥርዎ",
    "confirmLive" to "ማረጋገጫ በማሳወቂያዎች ውስጥ ይገኛል።",
    "confirmDemo" to "ማረጋገጫ በማሳወቂያዎች ውስጥ ይገኛል።\nይህ ሙከራ በመሣሪያዎ ተቀምጧል፤ ወደ ቢሮ አልተላከም።",
    "followUpSent" to "ክትትል ተልኳል",
    "escalationRequested" to "ማሳደግ ተጠይቋል",
    "informationSent" to "መረጃ ተልኳል",
    "demoSavedSnackbar" to "የሙከራ የመገናኛ ዝርዝሮች በዚህ መሣሪያ ተቀምጠዋል።",
    "chooseTitle" to "አዲስ የአገልግሎት ጥያቄ",
    "chooseHeading" to "እንዴት ልንረዳዎ?",
    "chooseSub" to "የሚፈልጉትን የውሃ አገልግሎት ይምረጡ።\nከመላክ በፊት ዝርዝሩን መገምገም ይችላሉ።",
    "continueBtn" to "ቀጥል",
    "complaintInstead" to "የአገልግሎት ችግኝ አለ?\nከመነሻ ቅሬታ ያቅርቡን ይጠቀሙ።",
    "submitComplaintTitle" to "ቅሬታ ያቅርቡ",
    "serviceRequestTitle" to "የአገልግሎት ጥያቄ",
    "sending" to "በመላክ ላይ…",
    "submitRequest" to "ጥያቄ ያቅርቡ",
    "complaintRefNote" to "ቅሬታዎ የራሱ ማጣቀሻ ቁጥር ይኖረዋል።",
    "serviceRefNote" to "ልዩ የማጣቀሻ ቁጥር ይደርስዎታል።",
    "complaintListen" to "ለመስማት ዝግጁ ነን",
    "requestWater" to "የውሃ አገልግሎት ይጠይቁ",
    "complaintListenSub" to "ነባር የአገልግሎት ጥያቄ አያስፈልግም።",
    "requestWaterSub" to "የመገናኛ ዝርዝሮች ከመገለጫዎ ይመጣሉ።",
    "noProperty" to "እስካሁን ከቤተሰብዎ ጋር የተገናኘ ንብረት የለም። ከማቅረብ በፊት ቅርንጫፉ ንብረት እንዲያገናኝ ይጠይቁ።",
    "checkFields" to "ለመቀጠል የተመለከቱትን መስኮች ያስተካክሉ።",
    "complaintCategory" to "የቅሬታ ምድብ *",
    "linkExisting" to "ነባር ጥያቄ ያገናኙ (አማራጭ)",
    "noneLinked" to "ምንም — እንደ አዲስ ቅሬታ ያቅርቡ",
    "serviceType" to "የአገልግሎት አይነት *",
    "accountNumber" to "የደንበኛ / መለያ ቁጥር (ካለ)",
    "accountHint" to "ለአዲስ ግንኙነት አያስፈልግም",
    "serviceLocationStar" to "የአገልግሎት ቦታ *",
    "propertyStar" to "ንብረት *",
    "descriptionStar" to "መግለጫ *",
    "describeNeed" to "የሚፈልጉትን አገልግሎት ይግለጹ",
    "explainHappened" to "ምን እንደተፈጠረ ያብራሩ",
    "attachmentOptional" to "ተጨማሪ ማስረጃ (አማራጭ)",
    "addFile" to "ፎቶ ወይም ሰነድ ያክሉ",
    "checkingFile" to "ማያያዣ በመፈተሽ ላይ…",
    "fileHint" to "JPG፣ PNG ወይም PDF · ከፍተኛ 5 ሜባ",
    "selectedDemo" to "ለዚህ የመሣሪያ ሙከራ ተመርጧል",
    "selectedLive" to "ይህ ፋይል ከጥያቄዎ ጋር ይሰቀላል",
    "removeAttachment" to "ማያያዣ አስወግድ",
    "complaintBillingNote" to "የቆጣሪ ንባብ እና የክፍያ ችግሮች እዚህ ይገለጻሉ። ንባብ ወይም ክፍያ በመተግበሪያው አይደረግም።",
    "serviceRequiredNote" to "የሚያስፈልጉ መስኮች በ * ምልክት ተደርጎባቸዋል። በዚህ መተግበሪያ ክፍያ አይሰበሰብም።",
    "enterLocation" to "የአገልግሎት ቦታ ያስገቡ።",
    "propertyRequired" to "የተገናኘ የቤተሰብ ንብረት ያስፈልጋል።",
    "followUpTitle" to "ክትትል / ማሳደግ",
    "askUpdate" to "ዝመና ይጠይቁ",
    "escalationOpen" to "ለዚህ ጥያቄ ማሳደግ ክፍት ነው። አሁንም ክትትል ማከል ይችላሉ።",
    "followUpHint" to "ለዚህ ጥያቄ ዝመና ይጠበቅ ነበር። ክትትል መላክ ወይም ማሳደግ መጠየቅ ይችላሉ።",
    "reason" to "ምክንያት",
    "messageStar" to "መልእክት *",
    "messageMin" to "ቢያንስ 10 ፊደላት ያለ መልእክት ያስገቡ።",
    "whenEscalate" to "መቼ ማሳደግ አለብኝ?",
    "whenEscalateBody" to "የሚጠበቀው የዝመና ቀን ካለፈ እና እርዳታ ከፈለጉ ተጨማሪ ግምገማ ይጠይቁ። ውጤቱን እዚህ መከታተል ይችላሉ።",
    "sendFollowUp" to "ክትትል ላክ",
    "requestEscalation" to "ማሳደግ ጠይቅ",
    "provideTitle" to "መረጃ ያቅርቡ",
    "aLittleMore" to "ትንሽ ተጨማሪ ዝርዝር",
    "yourMessage" to "መልእክትዎ *",
    "sendInformation" to "መረጃ ላክ",
    "infoLive" to "ምላሽዎ ወደ የጥያቄው ዝመናዎች ይታከላል። በዚህ ገጽ ላይ ያሉ ማያያዣዎች በመሣሪያው ይቀራሉ።",
    "infoDemo" to "ምላሽዎ ወደ የሙከራ ጥያቄው ዝመናዎች ይታከላል።",
    "editProfileTitle" to "መገለጫ ያርትዑ",
    "keepDetails" to "ዝርዝሮችዎን ያዘምኑ",
    "fullName" to "ሙሉ ስም *",
    "subcity" to "ክፍለ ከተማ / ቀበሌ",
    "enterName" to "ስምዎን ያስገቡ።",
    "validPhone" to "ትክክለኛ ስልክ ቁጥር ያስገቡ።",
    "profileNote" to "የመገናኛ መገለጫ ማዘመን ቀድሞ የቀረቡ ጥያቄዎችን ቦታ አይቀይርም። ኢሜይል እና የይለፍ ቃል በመለያ እና ደህንነት ያስተዳድሩ።",
    "saveChanges" to "ለውጦችን አስቀምጥ",
    "onboardTitle" to "የዜጋ መለያዎን ይጨርሱ",
    "onboardSub" to "የሀዋሳ ውሃ ቤተሰብዎ ከዚህ መግቢያ ጋር ይገናኛል።",
    "tryAgain" to "እንደገና ሞክር",
    "couldntLoad" to "ጥያቄዎችዎን መጫን አልተቻለም",
    "properties" to "የእርስዎ ንብረቶች",
    "propertiesSub" to "አንድ የቤተሰብ መለያ ብዙ የተገናኙ ቤቶችን ማስተዳደር ይችላል።",
    "linkProperty" to "ሌላ ንብረት ያገናኙ",
    "noPropertiesTitle" to "እስካሁን የተገናኘ ንብረት የለም",
    "noPropertiesBody" to "የሀዋሳ ውሃ ቅርንጫፍ ንብረት እንዲያገናኝ ይጠይቁ፣ ወይም ከታች ጥያቄ ያቅርቡ።",
    "claimFormTitle" to "የንብረት ግንኙነት ይጠይቁ",
    "claimFormSub" to "የደንበኛ አገልግሎት ኃላፊ ወይም ቅርንጫፍ አስተዳዳሪ ቤቱ ከመጨመሩ በፊት ይገመግማል።",
    "liveRequired" to "የንብረት ጥያቄ ለማስቀመጥ የቀጥታ ኤፒአይ ያስፈልጋል።",
    "claimLabel" to "መለያ ስም *",
    "claimAddress" to "አድራሻ *",
    "claimBranch" to "ቅርንጫፍ *",
    "claimCustomer" to "የውሃ ደንበኛ ቁጥር (አማራጭ)",
    "claimNote" to "ለሰራተኛ ማስታወሻ",
    "submitClaim" to "ጥያቄ ያቅርቡ",
    "yourClaims" to "የእርስዎ ጥያቄዎች",
    "claimPending" to "በመጠባበቅ ላይ",
    "claimApproved" to "ጸድቋል",
    "claimRejected" to "ውድቅ ተደርጓል",
    "verified" to "ተረጋግጧል",
    "homeNoProperty" to "እስካሁን ንብረት አልተገናኘም። ከመገለጫ የእርስዎ ንብረቶችን ይክፈቱ።",
    "followUpLiveHint" to "ክትትል መላክ ወይም ማሳደግ መጠየቅ ይችላሉ።",
    "followUpDemoHint" to "የሚጠበቀው የዝመና ቀን አልፏል።\nክትትል ማድረግ ወይም ማሳደግ መጠየቅ ይችላሉ።",
    "backToHome" to "ወደ መነሻ ተመለስ",
    "needMoreDefault" to "ግምገማው እንዲቀጥል የተጠየቁትን ዝርዝሮች ያቅርቡ።",
    "claimLabelError" to "አጭር የንብረት መለያ ያስገቡ።",
    "claimAddressError" to "የንብረት አድራሻ ያስገቡ (ቢያንስ 8 ፊደላት)።",
    "claimBranchError" to "የሀዋሳ ውሃ ቅርንጫፍ ይምረጡ።",
    "customerNumber" to "የደንበኛ ቁጥር",
    "notAssigned" to "አልተመደበም",
    "locationHint" to "ክፍለ ከተማ፣ ቀበሌ እና አቅራቢያ ምልክት",
    "infoMessageMin" to "ቢያንስ 10 ፊደላት ያስገቡ።",
    "followUpPlaceholder" to "እባክዎ ስለ ጥያቄዬ ዝመና ያጋሩ…",
    "infoPlaceholder" to "ቢሮው የጠየቃቸውን ዝርዝሮች ያክሉ",
    "phonePlaceholder" to "+251 9XX XXX XXX",
    "locationPlaceholder" to "ታቦር · ቀበሌ 05",
    "namePlaceholder" to "ሙሉ ስምዎን ያስገቡ",
    "claimLabelHint" to "የቤተሰብ ሱቅ",
    "claimAddressHint" to "ቀበሌ፣ ምልክት",
    "claimCustomerHint" to "DO-10482",
    "loadClaimsError" to "የንብረት ጥያቄዎችን መጫን አልተቻለም።",
    "submitClaimError" to "ይህን ጥያቄ ማቅረብ አልተቻለም።",
    "followUpError" to "ይህን ክትትል መላክ አልተቻለም።",
    "informationError" to "ይህን መረጃ መላክ አልተቻለም።",
    "submitCaseError" to "ይህን ጥያቄ ማቅረብ አልተቻለም።",
    "uploadError" to "ይህን ፋይል መስቀል አልተቻለም።",
    "openNotifications" to "ማሳወቂያዎችን ክፈት",
    "back" to "ተመለስ",
    "statusReview" to "በግምገማ ላይ",
    "statusInfo" to "መረጃ ያስፈልጋል",
    "statusDone" to "ተጠናቋል",
    "stepReviewDetail" to "ማቅረቢያዎ በግምገማ ላይ ነው።",
    "stepInProgressDetail" to "የአገልግሎት ሥራ ተጀምሯል።",
    "stepCompletedDetail" to "አገልግሎትዎ ተጠናቋል።",
    "stepInfoDetail" to "ለመቀጠል ትንሽ ተጨማሪ ዝርዝር እንፈልጋለን።",
    "stepNextDetail" to "ቀጣዩን ደረጃ እናሳውቅዎታለን።",
    "requestReceivedDetail" to "ጥያቄዎ ደርሷል።",
    "complaintReceivedDetail" to "ቅሬታዎ ደርሷል።",
    "selectedSuffix" to " ተመርጧል",
    "submittedOn" to "የቀረበበት {date}",
    "unreadLine" to "{count} ያልተነበቡ · ስለ ማቅረቢያዎችዎ ዝመናዎች",
    "describeMin" to "ምን እንደተፈጠረ ይግለጹ (ቢያንስ {n} ፊደላት)።",
    "linkedRequest" to "የተገናኘ ጥያቄ: {ref}",
    "attachmentLine" to "ማያያዣ: {name}",
    "messageAdded" to "መልእክትዎ ወደ\n{ref} ታክሏል።",
)

private val SID = mapOf(
    "navHome" to "Umi",
    "navRequests" to "Gaaffo kiiro",
    "navInbox" to "Haaro meymaasa",
    "navProfile" to "Maareekko",
    "hello" to "Keere, {name}",
    "homeSubtitle" to "Techo hiitto kaa kaa'lino?",
    "homeNewService" to "Haaro owaante\ngaaffo",
    "homeComplaint" to "Daafo\nshiqishshi",
    "homeTrack" to "Gaaffo\nhordofi",
    "ourServices" to "Owaante kiiro",
    "recent" to "Mule gaaffuwa",
    "viewAll" to "Baala ilali",
    "needHelp" to "Kaa'lo hasattu? Dancha owaante mine gaafadhu.",
    "connected" to "Hawaasa Dancha xaadino",
    "demoWorkspace" to "Leellishsha workspace · Tini masiniinne kayino",
    "requestsTitle" to "Gaaffo kiiro",
    "requestsSub" to "Owaante gaaffuwa nna daafubba mitto darga.",
    "searchPlaceholder" to "Maallatenni woy fuulanni qoradhu",
    "filterAll" to "Baala",
    "filterServices" to "Owaante",
    "filterComplaints" to "Daafubba",
    "emptyTitle" to "Amma gaaffo dago",
    "emptyBody" to "Gaaffuwa nna daafubba tini xaawunni leellita.\nHasatto owaantenni hanafi.",
    "emptyMatchTitle" to "Woli gaaffo dago",
    "emptyMatchBody" to "Wole maallate, fuula woy filteri leelli.",
    "newServiceRequest" to "Haaro owaante gaaffo",
    "submitComplaint" to "Daafo shiqishshi",
    "clearFilters" to "Filteri haqi",
    "trackComplaint" to "Daafo hordofi",
    "trackRequest" to "Gaaffo hordofi",
    "trackComplaintBtn" to "Daafo hordofi",
    "trackRequestBtn" to "Gaaffo hordofi",
    "progress" to "Lonso",
    "stepSubmitted" to "Shiqino",
    "stepInReview" to "Qoratama keere",
    "stepInProgress" to "Hojje keere",
    "stepCompleted" to "Xumurino",
    "stepInfoNeeded" to "Odeessa hasamano",
    "stepResolution" to "Furmaata",
    "stepDelivery" to "Owaante kenni",
    "latestUpdate" to "Mule haaro",
    "yourDescription" to "Xawisi kiiro",
    "noLinked" to "Owaante gaaffo xaadino dago.",
    "provideInformation" to "Odeessa kenni",
    "backToRequests" to "Gaaffuwa galagali",
    "followUpEscalate" to "Hordofi / Ol qoli",
    "viewNotifications" to "Haaro meymaasa ilali",
    "notificationsTitle" to "Haaro meymaasa",
    "profileTitle" to "Maareekko",
    "citizenAccount" to "DAGATE MAAREEKO",
    "hawassaCity" to "Hawaasa Katama, Itoophiya",
    "email" to "Imeele",
    "phoneNumber" to "Bilbila lakki",
    "serviceLocation" to "Owaante darga",
    "manageInAccount" to "Maareekko nna nageenya keere to'i",
    "addPhone" to "Bilbila lakki kiiro dabali",
    "addLocation" to "Owaante darga kiiro dabali",
    "language" to "Afii",
    "settings" to "Qindaa'ina",
    "appearance" to "Mul'ata",
    "themeLight" to "Ifa",
    "themeDark" to "Dukkana",
    "themeSystem" to "Sirna",
    "markAsRead" to "Nabbabame jedhi",
    "markAllRead" to "Hunda nabbabame jedhi",
    "editProfile" to "Maareekko giigi",
    "accountSecurity" to "Maareekko nna nageenya",
    "logout" to "Ba'i",
    "signingOut" to "Ba'a keere…",
    "logoutConfirmTitle" to "Ba'ita?",
    "logoutConfirmBody" to "Leellishsha gaaffuwa tini masiniinne hafita. Drafti hoogino.",
    "cancel" to "Haqi",
    "privacyNote" to "Gaaffuwa nna daafubba kiiro ati qofanni ilalta.\nHawaasa Dancha · Dagate owaante",
    "accountTitle" to "Maareekko nna nageenya",
    "requestSubmitted" to "Gaaffo shiqino",
    "complaintReceived" to "Daafo adhino",
    "requestSavedBody" to "Owaante gaaffo kiiro kayino.\nYeroo kamiyyuu hordofuu dandeessa.",
    "complaintThanksBody" to "Daafo riporte assite galateeffanna.\nYeroo kamiyyuu hordofuu dandeessa.",
    "yourReference" to "MAALLATE LAKKI KIIRO",
    "confirmLive" to "Mirkaneesso Haaro meymaasa keere jira.",
    "confirmDemo" to "Mirkaneesso Haaro meymaasa keere jira.\nLeellishsha tini masiniinne kayino; mineetti ergamne.",
    "followUpSent" to "Hordofo ergamino",
    "escalationRequested" to "Ol qolama gaafatamino",
    "informationSent" to "Odeessa ergamino",
    "demoSavedSnackbar" to "Leellishsha tuqa odeessa tini masiniinne kayino.",
    "chooseTitle" to "Haaro owaante gaaffo",
    "chooseHeading" to "Hiitto kaa kaa'lino?",
    "chooseSub" to "Hasatto dancha owaante doori.\nErgamu dura mashalaqqe qoratamta.",
    "continueBtn" to "Itti fufi",
    "complaintInstead" to "Owaante daafo jira?\nUmi irra Daafo shiqishshi horoonsiri.",
    "submitComplaintTitle" to "Daafo shiqishshi",
    "serviceRequestTitle" to "Owaante gaaffo",
    "sending" to "Ergama keere…",
    "submitRequest" to "Gaaffo shiqishshi",
    "complaintRefNote" to "Daafo kiiro mataa maallate lakki qaba.",
    "serviceRefNote" to "Adda maallate lakki argatta.",
    "complaintListen" to "Dhageeffachuuf qophiidha",
    "requestWater" to "Dancha owaante gaafadhu",
    "complaintListenSub" to "Jiru owaante gaaffo hasamano miti.",
    "requestWaterSub" to "Tuqa odeessa maareekko kiiro irra dhufa.",
    "noProperty" to "Amma manne uurrinsha xaadino dago. Shiqishu dura dame uurrinsha xaadisi.",
    "checkFields" to "Itti fufuuf mallattoo dirreewwan sirreessi.",
    "complaintCategory" to "Daafo fuula *",
    "linkExisting" to "Jiru gaaffo xaadisi (filannoo)",
    "noneLinked" to "Homaa — haaro daafo shiqishshi",
    "serviceType" to "Owaante gosa *",
    "accountNumber" to "Maamila / maareekko lakki (yoo jiraate)",
    "accountHint" to "Haaro xaadoof hasamano miti",
    "serviceLocationStar" to "Owaante darga *",
    "propertyStar" to "Uurrinsha *",
    "descriptionStar" to "Xawisi *",
    "describeNeed" to "Hasatto owaante xawisi",
    "explainHappened" to "Maal ta'e ibsi",
    "attachmentOptional" to "Deeggarsa faayila (filannoo)",
    "addFile" to "Suura woy sanada dabali",
    "checkingFile" to "Faayila qoratama keere…",
    "fileHint" to "JPG, PNG woy PDF · Guddina 5 MB",
    "selectedDemo" to "Tini masiniinne leellishshaaf dooramino",
    "selectedLive" to "Faayilli kun gaaffo kiiro wajjin olfe'ama",
    "removeAttachment" to "Faayila haqi",
    "complaintBillingNote" to "Meetire nabbawa nna baasi daafubba tini xaawunni riporte assitamu. Nabbawa woy baasi app keessatti hin hojjetamu.",
    "serviceRequiredNote" to "Dirreewwan barbaachisan * mallattoo qabu. App kana keessatti kaffaltiin hin walitti qabamu.",
    "enterLocation" to "Owaante darga galchi.",
    "propertyRequired" to "Xaadino manne uurrinsha hasamano.",
    "followUpTitle" to "Hordofi / Ol qoli",
    "askUpdate" to "Haaro gaafadhu",
    "escalationOpen" to "Tini gaaffof ol qolama banamino. Hordofo dabaluu dandeessa.",
    "followUpHint" to "Tini gaaffof haaro eegamino ture. Hordofo erguu ykn ol qolama gaafachuu dandeessa.",
    "reason" to "Sababa",
    "messageStar" to "Ergaa *",
    "messageMin" to "Yoo xiqqaate qubee 10 galchi.",
    "whenEscalate" to "Yoom ol qola?",
    "whenEscalateBody" to "Haaro eegamino yeroo darbite kaa'lo hasattu, dabalata qorowo gaafadhu. Bu'aa tini xaawunni hordofita.",
    "sendFollowUp" to "Hordofo ergi",
    "requestEscalation" to "Ol qolama gaafadhu",
    "provideTitle" to "Odeessa kenni",
    "aLittleMore" to "Xiqqoo dabalata mashalaqqe",
    "yourMessage" to "Ergaa kiiro *",
    "sendInformation" to "Odeessa ergi",
    "infoLive" to "Deebii kiiro gaaffo haaro keessatti dabalama. Tini xaawu faayilawwa masiniinne hafita.",
    "infoDemo" to "Deebii kiiro leellishsha gaaffo haaro keessatti dabalama.",
    "editProfileTitle" to "Maareekko giigi",
    "keepDetails" to "Odeessa kiiro haaromsi",
    "fullName" to "Maqaa guutuu *",
    "subcity" to "Kutaa magaalaa / Ganda",
    "enterName" to "Maqaa kiiro galchi.",
    "validPhone" to "Sirrii bilbila lakki galchi.",
    "profileNote" to "Tuqa maareekko haaromsuun gaaffuwa duraan shiqino darga hin jijjiiru. Imeele nna iccitii jecha Maareekko nna nageenya keere to'i.",
    "saveChanges" to "Jijjiirama olkaa'i",
    "onboardTitle" to "Dagate maareekko xumuri",
    "onboardSub" to "Hawaasa Dancha manne kiiro tini eonni wajjin xaadama.",
    "tryAgain" to "Ammas yaali",
    "couldntLoad" to "Gaaffuwa kiiro fe'uu hin dandeenye",
    "properties" to "Uurrinshubba kiiro",
    "propertiesSub" to "Mitto manne maareekko hedduu xaadino minne to'uu danda'a.",
    "linkProperty" to "Wole uurrinsha xaadisi",
    "noPropertiesTitle" to "Amma xaadino uurrinsha dago",
    "noPropertiesBody" to "Hawaasa Dancha dame uurrinsha xaadisi, woy gadii gaaffo shiqishshi.",
    "claimFormTitle" to "Uurrinsha xaado gaafadhu",
    "claimFormSub" to "Maamila tajaajila mataa woy dame to'aanchaa mine dabalmu dura qorata.",
    "liveRequired" to "Uurrinsha gaaffo kayuuf live API hasamano.",
    "claimLabel" to "Maqaa *",
    "claimAddress" to "Teessoo *",
    "claimBranch" to "Dame *",
    "claimCustomer" to "Dancha maamila lakki (filannoo)",
    "claimNote" to "Hojjetaaf yaadannoo",
    "submitClaim" to "Gaaffo shiqishshi",
    "yourClaims" to "Gaaffuwa kiiro",
    "claimPending" to "Eegama keere",
    "claimApproved" to "Mirkanaa'e",
    "claimRejected" to "Didame",
    "verified" to "Mirkanaa'e",
    "homeNoProperty" to "Amma uurrinsha xaadino dago. Maareekko keessaa Uurrinshubba kiiro bani.",
    "followUpLiveHint" to "Hordofo erguu ykn ol qolama gaafachuu dandeessa.",
    "followUpDemoHint" to "Haaro eegamino yeroo darbite.\nHordofuu ykn ol qolama gaafachuu dandeessa.",
    "backToHome" to "Umi galagali",
    "needMoreDefault" to "Qorowo itti fufuuf odeessa gaafatamino kenni.",
    "claimLabelError" to "Gabaabaa uurrinsha maqaa galchi.",
    "claimAddressError" to "Uurrinsha teessoo galchi (yoo xiqqaate 8).",
    "claimBranchError" to "Hawaasa Dancha dame doori.",
    "customerNumber" to "Maamila lakki",
    "notAssigned" to "Hin ramadamne",
    "locationHint" to "Kutaa magaalaa, ganda nna mallattoo",
    "infoMessageMin" to "Yoo xiqqaate qubee 10 galchi.",
    "followUpPlaceholder" to "Gaaffo kiiro haaro qoodi…",
    "infoPlaceholder" to "Mine gaafate mashalaqqe dabali",
    "phonePlaceholder" to "+251 9XX XXX XXX",
    "locationPlaceholder" to "Tabor · Kebele 05",
    "namePlaceholder" to "Maqaa guutuu kiiro galchi",
    "claimLabelHint" to "Manne suuqii",
    "claimAddressHint" to "Ganda, mallattoo",
    "claimCustomerHint" to "DO-10482",
    "loadClaimsError" to "Uurrinsha gaaffuwa fe'uu hin dandeenye.",
    "submitClaimError" to "Tini gaaffo shiqisuu hin dandeenye.",
    "followUpError" to "Tini hordofo erguu hin dandeenye.",
    "informationError" to "Tini odeessa erguu hin dandeenye.",
    "submitCaseError" to "Tini gaaffo shiqisuu hin dandeenye.",
    "uploadError" to "Tini faayila olfe'uu hin dandeenye.",
    "openNotifications" to "Haaro meymaasa bani",
    "back" to "Galagali",
    "statusReview" to "Qoratama keere",
    "statusInfo" to "Odeessa hasamano",
    "statusDone" to "Xumurino",
    "stepReviewDetail" to "Shiqino kiiro qoratama keere.",
    "stepInProgressDetail" to "Owaante hojje hanafino.",
    "stepCompletedDetail" to "Owaante kiiro xumurino.",
    "stepInfoDetail" to "Itti fufuuf xiqqoo mashalaqqe hasanna.",
    "stepNextDetail" to "Itti aanu tarkaanfii si beeksifna.",
    "requestReceivedDetail" to "Gaaffo kiiro adhino.",
    "complaintReceivedDetail" to "Daafo kiiro adhino.",
    "selectedSuffix" to " dooramino",
    "submittedOn" to "Shiqino {date}",
    "unreadLine" to "{count} hin nabbabamne · Shiqino kiiro haaro",
    "describeMin" to "Maal ta'e xawisi (yoo xiqqaate {n} qubee).",
    "linkedRequest" to "Xaadino gaaffo: {ref}",
    "attachmentLine" to "Faayila: {name}",
    "messageAdded" to "Ergaa kiiro\n{ref} keessatti dabalame.",
)

private val TABLES = mapOf("en" to EN, "am" to AM, "sid" to SID)

private val CATEGORIES = mapOf(
    "en" to mapOf(
        "New Water Connection" to "New Water Connection",
        "Water-Meter Inspection" to "Water-Meter Inspection",
        "Water-Meter Replacement" to "Water-Meter Replacement",
        "Water Reconnection" to "Water Reconnection",
        "New Sewerage Connection" to "New Sewerage Connection",
        "Sewerage Blockage / Overflow" to "Sewerage Blockage / Overflow",
        "Sewerage Line Inspection" to "Sewerage Line Inspection",
        "Service Delay" to "Service Delay",
        "Unusual Meter Reading" to "Unusual Meter Reading",
        "Payment Discrepancy" to "Payment Discrepancy",
        "Other Service-Related Complaint" to "Other Service-Related Complaint",
    ),
    "am" to mapOf(
        "New Water Connection" to "አዲስ የውሃ ግንኙነት",
        "Water-Meter Inspection" to "የቆጣሪ ምርመራ",
        "Water-Meter Replacement" to "የቆጣሪ መቀየር",
        "Water Reconnection" to "የውሃ ዳግም ግንኙነት",
        "New Sewerage Connection" to "አዲስ የፍሳሽ ግንኙነት",
        "Sewerage Blockage / Overflow" to "የፍሳሽ መዘጋት ወይም መፍሰስ",
        "Sewerage Line Inspection" to "የፍሳሽ መስመር ምርመራ",
        "Service Delay" to "የአገልግሎት መዘግየት",
        "Unusual Meter Reading" to "ያልተለመደ የቆጣሪ ንባብ",
        "Payment Discrepancy" to "የክፍያ ልዩነት",
        "Other Service-Related Complaint" to "ሌላ ቅሬታ",
    ),
    "sid" to mapOf(
        "New Water Connection" to "Haaro dancha xaado",
        "Water-Meter Inspection" to "Meetire qorowo",
        "Water-Meter Replacement" to "Meetire soorro",
        "Water Reconnection" to "Dancha galagalte xaado",
        "New Sewerage Connection" to "Haaro finca xaado",
        "Sewerage Blockage / Overflow" to "Finca cufama woy bu'a",
        "Sewerage Line Inspection" to "Finca sare qorowo",
        "Service Delay" to "Owaante seerama",
        "Unusual Meter Reading" to "Mithe meetire nabbawa",
        "Payment Discrepancy" to "Baasi badooshshe",
        "Other Service-Related Complaint" to "Wole daafo",
    ),
)

private val HELP = mapOf(
    "en" to mapOf(
        "New Water Connection" to "Apply for a new water connection for your home or property.",
        "Water-Meter Inspection" to "Request a check for an inaccurate or faulty water meter.",
        "Water-Meter Replacement" to "Replace a damaged or nonworking water meter.",
        "Water Reconnection" to "Restore a previously disconnected water supply.",
        "New Sewerage Connection" to "Connect a property to the sewerage network.",
        "Sewerage Blockage / Overflow" to "Report a blocked or overflowing sewerage line.",
        "Sewerage Line Inspection" to "Request an inspection of a sewerage line.",
    ),
    "am" to mapOf(
        "New Water Connection" to "አዲስ ቤት ወይም ንብረት ያገናኙ።",
        "Water-Meter Inspection" to "የቆጣሪ ችግኝ እንዲመረመር ይጠይቁ።",
        "Water-Meter Replacement" to "የተበላሸ ወይም ያረጀ ቆጣሪ ይቀይሩ።",
        "Water Reconnection" to "የተቋረጠ አገልግሎት መልሰው ያገናኙ።",
        "New Sewerage Connection" to "ንብረትን ከፍሳሽ መስመር ጋር ያገናኙ።",
        "Sewerage Blockage / Overflow" to "የተዘጋ ወይም የሚፈስ የፍሳሽ መስመር ያሳውቁ።",
        "Sewerage Line Inspection" to "የፍሳሽ መስመር እንዲመረመር ይጠይቁ።",
    ),
    "sid" to mapOf(
        "New Water Connection" to "Haaro mine woy uurrinsha xaadisi.",
        "Water-Meter Inspection" to "Meetire xibbi qoratama gaafadhu.",
        "Water-Meter Replacement" to "Meetire hooggino soorri.",
        "Water Reconnection" to "Tiniqantino owaante galagalte xaadisi.",
        "New Sewerage Connection" to "Uurrinsha finca sare xaadisi.",
        "Sewerage Blockage / Overflow" to "Cufamino woy bu'antino finca riporte assi.",
        "Sewerage Line Inspection" to "Finca sare qoratama gaafadhu.",
    ),
)

private val API = mapOf(
    "en" to mapOf(
        "submitted" to "Your submission has been received and is awaiting review.",
        "under_review" to "Your submission is being reviewed.",
        "awaiting_information" to "Please provide the requested details so the review can continue.",
        "assigned" to "Your request has been assigned.",
        "in_progress" to "Service work is in progress.",
        "resolved" to "Your request has been resolved.",
        "closed" to "Your request is complete.",
        "rejected" to "Your request was rejected.",
    ),
    "am" to mapOf(
        "submitted" to "ማቅረቢያዎ ደርሷል እና ግምገማ ይጠብቃል።",
        "under_review" to "ማቅረቢያዎ በግምገማ ላይ ነው።",
        "awaiting_information" to "ግምገማው እንዲቀጥል የተጠየቁትን ዝርዝሮች ያቅርቡ።",
        "assigned" to "ጥያቄዎ ተመድቧል።",
        "in_progress" to "የአገልግሎት ሥራ በሂደት ላይ ነው።",
        "resolved" to "ጥያቄዎ ተፈትቷል።",
        "closed" to "ጥያቄዎ ተጠናቋል።",
        "rejected" to "ጥያቄዎ ውድቅ ተደርጓል።",
    ),
    "sid" to mapOf(
        "submitted" to "Shiqino kiiro adhino nna qorowo eegama.",
        "under_review" to "Shiqino kiiro qoratama keere.",
        "awaiting_information" to "Qorowo itti fufuuf odeessa gaafatamino kenni.",
        "assigned" to "Gaaffo kiiro ramadino.",
        "in_progress" to "Owaante hojje keere jira.",
        "resolved" to "Gaaffo kiiro furamino.",
        "closed" to "Gaaffo kiiro xumurino.",
        "rejected" to "Gaaffo kiiro didamino.",
    ),
)
