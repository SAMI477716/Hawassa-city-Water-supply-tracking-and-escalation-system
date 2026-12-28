package et.hawassawater.citizen

import android.content.Context
import android.content.SharedPreferences
import android.net.Uri
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.clerk.api.Clerk
import com.clerk.api.network.serialization.ClerkResult
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject

/** Device workspace. Demo tests stay local; the signed-in app uses the hosted API. */
class CitizenStore(
    private val preferences: SharedPreferences? = null,
    initialProfile: ContactProfile = ContactProfile(),
    val liveApi: Boolean = false,
) {
    var cases by mutableStateOf(if (liveApi) emptyList() else readCases() ?: sampleCases())
        private set
    var notices by mutableStateOf(if (liveApi) emptyList() else readNotices() ?: sampleNotices())
        private set
    var profile by mutableStateOf(readProfile() ?: initialProfile)
        private set
    var properties by mutableStateOf<List<LinkedProperty>>(emptyList())
        private set
    var branches by mutableStateOf<List<ServiceBranch>>(emptyList())
        private set
    var claims by mutableStateOf<List<PropertyClaim>>(emptyList())
        private set
    var loading by mutableStateOf(liveApi)
        private set
    var error by mutableStateOf<String?>(null)
        private set
    var needsOnboarding by mutableStateOf(false)
        private set
    var locale by mutableStateOf(preferences?.getString("locale", "en") ?: "en")
        private set
    var catalog by mutableStateOf(fallbackCatalog())
        private set

    fun serviceKeys() = catalog.filter { it.kind == CaseKind.Service }.map { it.key }.ifEmpty { serviceNames }
    fun complaintKeys() = catalog.filter { it.kind == CaseKind.Complaint }.map { it.key }.ifEmpty { complaintCategories }

    suspend fun bootstrap() {
        if (!liveApi) return
        loading = true
        error = null
        try {
            val token = sessionToken()
            try {
                val me = CitizenApi.me(token)
                if (me.optString("kind") == "staff") throw ApiException(403, "citizen_required", "This Clerk account is a staff login. Use a citizen account in the Android app.")
                profile = profile.copy(name = me.optString("displayName").ifBlank { profile.name })
                me.optString("preferredLocale").takeIf { it in setOf("en", "am", "sid") }?.let { chooseLocale(it) }
                needsOnboarding = false
                refresh(token)
            } catch (cause: ApiException) {
                if (cause.code == "account_not_onboarded") {
                    needsOnboarding = true
                    cases = emptyList()
                    notices = emptyList()
                    catalog = runCatching { CitizenApi.categories() }.getOrDefault(fallbackCatalog()).ifEmpty { fallbackCatalog() }
                } else throw cause
            }
        } catch (cause: Exception) {
            error = cause.message ?: "Unable to load your requests."
        } finally {
            loading = false
        }
    }

    fun chooseLocale(value: String) {
        locale = value
        preferences?.edit()?.putString("locale", value)?.apply()
    }

    suspend fun persistLocale() {
        if (!liveApi || needsOnboarding) return
        runCatching { CitizenApi.updateLocale(sessionToken(), locale) }
    }

    suspend fun completeOnboarding(displayName: String) {
        loading = true
        error = null
        try {
            CitizenApi.onboard(sessionToken(), displayName, locale)
            needsOnboarding = false
            profile = profile.copy(name = displayName.trim())
            refresh()
        } catch (cause: Exception) {
            error = cause.message ?: "Unable to complete account setup."
            throw cause
        } finally {
            loading = false
        }
    }

    suspend fun refresh(existingToken: String? = null) {
        if (!liveApi) return
        val token = existingToken ?: sessionToken()
        catalog = runCatching { CitizenApi.categories() }.getOrDefault(fallbackCatalog()).ifEmpty { fallbackCatalog() }
        properties = CitizenApi.properties(token)
        val loaded = CitizenApi.cases(token, properties)
        val openEscalations = runCatching { CitizenApi.openEscalations(token) }.getOrDefault(emptySet())
        cases = loaded.map { it.copy(escalated = it.reference in openEscalations) }
        notices = CitizenApi.notifications(token, cases)
        runCatching { loadClaims(token) }
    }

    suspend fun loadClaims(existingToken: String? = null) {
        if (!liveApi) return
        val token = existingToken ?: sessionToken()
        branches = CitizenApi.branches(token)
        claims = CitizenApi.propertyClaims(token)
    }

    suspend fun submitClaim(label: String, address: String, branchId: String, customer: String, note: String): PropertyClaim {
        require(CaseRules.validClaim(label, address, branchId)) { "Check the property-claim fields." }
        val row = CitizenApi.submitPropertyClaim(sessionToken(), label, address, branchId, customer, note)
        loadClaims()
        return claims.firstOrNull { it.id == row.id } ?: row
    }

    suspend fun uploadEvidence(context: Context, uri: Uri, fileName: String, contentType: String): String {
        val bytes = withContext(Dispatchers.IO) {
            context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
                ?: throw ApiException(400, "file_required", "Couldn't open this file. Please choose another.")
        }
        require(bytes.isNotEmpty()) { "The selected file is empty." }
        require(bytes.size <= 5 * 1024 * 1024) { "File too large. Choose a file smaller than 5 MB." }
        return CitizenApi.uploadAttachment(
            sessionToken(),
            fileName.ifBlank { "evidence" },
            contentType.ifBlank { "application/octet-stream" },
            bytes,
        )
    }

    suspend fun loadDetail(reference: String) {
        if (!liveApi) return
        val detail = CitizenApi.caseDetail(sessionToken(), reference, properties)
        cases = cases.map { if (it.reference == reference) detail.copy(escalated = it.escalated) else it }
    }

    fun submit(category: String, kind: CaseKind, location: String, description: String, attachment: String, linked: String, accountNumber: String = ""): WaterCase {
        require(category in if (kind == CaseKind.Service) serviceKeys() else complaintKeys())
        require(CaseRules.validDescription(description))
        require(kind != CaseKind.Service || location.isNotBlank())
        require(linked.isBlank() || cases.any { it.reference == linked && it.kind == CaseKind.Service })
        val row = WaterCase(newReference(kind), category, kind, location = location.trim(), description = description.trim(), attachment = attachment, linkedReference = linked, accountNumber = accountNumber.trim())
        cases = listOf(row) + cases
        addNotice(if (kind == CaseKind.Service) "Request submitted" else "Complaint received", "Your demo submission is ready to track on this device.", row.reference)
        persist()
        return row
    }

    suspend fun submitLive(
        category: String,
        kind: CaseKind,
        propertyId: String,
        description: String,
        linked: String,
        attachmentIds: List<String> = emptyList(),
    ): WaterCase {
        require(description.trim().length >= 12) { "Describe what you need in at least 12 characters." }
        require(propertyId.isNotBlank()) { "A linked household property is required before submitting." }
        val row = CitizenApi.submitCase(sessionToken(), kind, category, propertyId, description, linked, properties, attachmentIds, catalog)
        refresh()
        return cases.firstOrNull { it.reference == row.reference } ?: row
    }

    fun followUp(reference: String, message: String, escalate: Boolean) {
        val row = cases.first { it.reference == reference }
        require(CaseRules.validDescription(message))
        require(if (escalate) CaseRules.canEscalate(row) else CaseRules.canFollowUp(row))
        cases = cases.map { if (it.reference == reference) it.copy(escalated = it.escalated || escalate, update = "${if (escalate) "Escalation requested" else "Follow-up sent"}: ${message.trim()}") else it }
        addNotice(if (escalate) "Escalation requested" else "Follow-up sent", "Your message was added to this demo request.", reference)
        persist()
    }

    suspend fun followUpLive(reference: String, reason: String, message: String, escalate: Boolean) {
        val token = sessionToken()
        if (escalate) CitizenApi.escalate(token, reference, "$reason\n\n$message")
        else CitizenApi.followUp(token, reference, reason, message)
        refresh()
        loadDetail(reference)
    }

    fun provideInformation(reference: String, message: String, attachment: String) {
        cases = cases.map { if (it.reference == reference) CaseRules.provideInformation(it, message).copy(attachment = attachment) else it }
        addNotice("Information sent", "Your response has been added to the demo request.", reference)
        persist()
    }

    suspend fun provideInformationLive(reference: String, message: String) {
        CitizenApi.provideInformation(sessionToken(), reference, message)
        refresh()
        loadDetail(reference)
    }

    fun markRead(id: String) { notices = notices.map { if (it.id == id) it.copy(read = true) else it }; persist() }

    fun markAllRead() { notices = notices.map { it.copy(read = true) }; persist() }

    suspend fun markReadLive(id: String) {
        CitizenApi.markRead(sessionToken(), id)
        notices = notices.map { if (it.id == id) it.copy(read = true) else it }
    }

    suspend fun markAllReadLive() {
        val token = sessionToken()
        notices.filter { !it.read }.forEach { runCatching { CitizenApi.markRead(token, it.id) } }
        notices = notices.map { it.copy(read = true) }
    }

    fun updateProfile(value: ContactProfile) { require(value.name.isNotBlank()); profile = value; persist() }

    private suspend fun sessionToken(): String = when (val result = Clerk.auth.getToken()) {
        is ClerkResult.Success -> result.value
        else -> throw ApiException(401, "token_unavailable", "Sign in again to reach the water service.")
    }

    private fun addNotice(title: String, body: String, reference: String) {
        notices = listOf(WaterNotice(java.util.UUID.randomUUID().toString(), title, body, reference, "Today")) + notices
    }
    private fun readCases(): List<WaterCase>? = runCatching {
        preferences?.getString("cases", null)?.let { raw ->
            val array = JSONArray(raw)
            (0 until array.length()).map { index -> array.getJSONObject(index).let {
                WaterCase(it.getString("reference"), it.getString("category"), CaseKind.valueOf(it.getString("kind")), CaseStatus.valueOf(it.getString("status")), it.getString("date"), it.optString("location"), it.optString("description"), it.optString("attachment"), it.optString("linked"), it.optString("update"), it.optBoolean("overdue"), it.optBoolean("escalated"), it.optString("accountNumber"))
            } }
        }
    }.getOrNull()
    private fun readNotices(): List<WaterNotice>? = runCatching {
        preferences?.getString("notices", null)?.let { raw ->
            val array = JSONArray(raw)
            (0 until array.length()).map { index -> array.getJSONObject(index).let { WaterNotice(it.getString("id"), it.getString("title"), it.getString("body"), it.getString("reference"), it.getString("date"), it.getBoolean("read")) } }
        }
    }.getOrNull()
    private fun readProfile(): ContactProfile? = runCatching {
        preferences?.getString("profile", null)?.let { JSONObject(it).let { p -> ContactProfile(p.getString("name"), p.getString("email"), p.getString("phone"), p.getString("location")) } }
    }.getOrNull()
    private fun persist() {
        if (liveApi) return
        preferences?.edit()?.putString("cases", JSONArray().apply { cases.forEach { row -> put(JSONObject().apply {
            put("reference", row.reference); put("category", row.category); put("kind", row.kind.name); put("status", row.status.name)
            put("date", row.date); put("location", row.location); put("description", row.description); put("attachment", row.attachment)
            put("linked", row.linkedReference); put("update", row.update); put("overdue", row.overdue); put("escalated", row.escalated)
            put("accountNumber", row.accountNumber)
        }) } }.toString())?.putString("notices", JSONArray().apply { notices.forEach { row -> put(JSONObject().apply {
            put("id", row.id); put("title", row.title); put("body", row.body); put("reference", row.reference); put("date", row.date); put("read", row.read)
        }) } }.toString())?.putString("profile", JSONObject().apply {
            put("name", profile.name); put("email", profile.email); put("phone", profile.phone); put("location", profile.location)
        }.toString())?.apply()
    }
}
