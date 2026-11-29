package et.hawassawater.citizen

import android.content.SharedPreferences
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import org.json.JSONArray
import org.json.JSONObject

/** A device-local demo workspace, separate for each authenticated Clerk user. */
class CitizenStore(private val preferences: SharedPreferences? = null, initialProfile: ContactProfile = ContactProfile()) {
    var cases by mutableStateOf(readCases() ?: sampleCases())
        private set
    var notices by mutableStateOf(readNotices() ?: sampleNotices())
        private set
    var profile by mutableStateOf(readProfile() ?: initialProfile)
        private set

    fun submit(category: String, kind: CaseKind, location: String, description: String, attachment: String, linked: String, accountNumber: String = ""): WaterCase {
        require(category in if (kind == CaseKind.Service) serviceNames else complaintCategories)
        require(CaseRules.validDescription(description))
        require(kind != CaseKind.Service || location.isNotBlank())
        require(linked.isBlank() || cases.any { it.reference == linked && it.kind == CaseKind.Service })
        val row = WaterCase(newReference(kind), category, kind, location = location.trim(), description = description.trim(), attachment = attachment, linkedReference = linked, accountNumber = accountNumber.trim())
        cases = listOf(row) + cases
        addNotice(if (kind == CaseKind.Service) "Request submitted" else "Complaint received", "Your demo submission is ready to track on this device.", row.reference)
        persist()
        return row
    }
    fun followUp(reference: String, message: String, escalate: Boolean) {
        val row = cases.first { it.reference == reference }
        require(CaseRules.validDescription(message))
        require(if (escalate) CaseRules.canEscalate(row) else CaseRules.canFollowUp(row))
        cases = cases.map { if (it.reference == reference) it.copy(escalated = it.escalated || escalate, update = "${if (escalate) "Escalation requested" else "Follow-up sent"}: ${message.trim()}") else it }
        addNotice(if (escalate) "Escalation requested" else "Follow-up sent", "Your message was added to this demo request.", reference)
        persist()
    }
    fun provideInformation(reference: String, message: String, attachment: String) {
        cases = cases.map { if (it.reference == reference) CaseRules.provideInformation(it, message).copy(attachment = attachment) else it }
        addNotice("Information sent", "Your response has been added to the demo request.", reference)
        persist()
    }
    fun markRead(id: String) { notices = notices.map { if (it.id == id) it.copy(read = true) else it }; persist() }
    fun updateProfile(value: ContactProfile) { require(value.name.isNotBlank()); profile = value; persist() }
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
