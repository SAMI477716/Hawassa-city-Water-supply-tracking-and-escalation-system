package et.hawassawater.citizen

import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.UUID

data class LinkedProperty(val id: String, val label: String, val address: String)

internal object CitizenApi {
    suspend fun me(token: String): JSONObject = ApiClient.jsonObject(ApiClient.request("/me", token = token))

    suspend fun categories(token: String? = null): List<CatalogCategory> {
        val array = ApiClient.jsonArray(ApiClient.request("/catalog/categories", token = token))
        return parseCatalog(array)
    }

    suspend fun onboard(token: String, displayName: String, locale: String = "en") {
        ApiClient.request("/households", "POST", token, JSONObject().put("displayName", displayName.trim()).put("locale", locale))
    }

    suspend fun properties(token: String): List<LinkedProperty> {
        val array = ApiClient.jsonArray(ApiClient.request("/properties", token = token))
        return (0 until array.length()).map { index ->
            array.getJSONObject(index).let {
                LinkedProperty(it.getString("id"), it.optString("label"), it.optString("address"))
            }
        }
    }

    suspend fun cases(token: String, properties: List<LinkedProperty>): List<WaterCase> {
        val payload = ApiClient.jsonObject(ApiClient.request("/cases?page=1&pageSize=50", token = token))
        val items = payload.getJSONArray("items")
        val labels = properties.associate { it.id to it.label }
        return (0 until items.length()).map { mapCase(items.getJSONObject(it), labels) }
    }

    suspend fun caseDetail(token: String, reference: String, properties: List<LinkedProperty>): WaterCase {
        val payload = ApiClient.jsonObject(ApiClient.request("/cases/${reference.encode()}", token = token))
        val labels = properties.associate { it.id to it.label }
        val item = mapCase(payload.getJSONObject("case"), labels, payload.optString("description"))
        val timeline = payload.optJSONArray("timeline")
        val latest = if (timeline != null && timeline.length() > 0) timeline.getJSONObject(timeline.length() - 1).optString("note") else item.update
        return item.copy(description = payload.optString("description"), update = latest.ifBlank { item.update })
    }

    suspend fun submitCase(
        token: String,
        kind: CaseKind,
        category: String,
        propertyId: String,
        description: String,
        linked: String,
        properties: List<LinkedProperty>,
        attachmentIds: List<String> = emptyList(),
        catalog: List<CatalogCategory> = emptyList(),
    ): WaterCase {
        val body = JSONObject()
            .put("kind", if (kind == CaseKind.Complaint) "complaint" else "service_request")
            .put("categoryCode", categoryCode(category, kind, catalog))
            .put("propertyId", propertyId)
            .put("description", description.trim())
            .put("details", JSONObject())
            .put("relatedRequestReference", linked.ifBlank { JSONObject.NULL })
            .put("attachmentIds", JSONArray().apply { attachmentIds.forEach { put(it) } })
        val created = ApiClient.jsonObject(
            ApiClient.request("/cases", "POST", token, body, UUID.randomUUID().toString()),
        )
        return mapCase(created, properties.associate { it.id to it.label }, description.trim())
    }

    suspend fun uploadAttachment(token: String, fileName: String, contentType: String, bytes: ByteArray): String {
        val raw = ApiClient.upload("/attachments", token, fileName, contentType, bytes)
        return ApiClient.jsonObject(raw).getString("id")
    }

    suspend fun updateLocale(token: String, locale: String) {
        ApiClient.request("/me/preferences", "PATCH", token, JSONObject().put("locale", locale))
    }

    suspend fun branches(token: String): List<ServiceBranch> {
        val array = ApiClient.jsonArray(ApiClient.request("/catalog/branches", token = token))
        return (0 until array.length()).map { index ->
            array.getJSONObject(index).let {
                ServiceBranch(it.getString("id"), it.optString("code"), it.optString("name"))
            }
        }
    }

    suspend fun propertyClaims(token: String): List<PropertyClaim> {
        val array = ApiClient.jsonArray(ApiClient.request("/property-claims", token = token))
        return (0 until array.length()).map { index -> mapClaim(array.getJSONObject(index)) }
    }

    suspend fun submitPropertyClaim(
        token: String,
        label: String,
        address: String,
        branchId: String,
        customer: String,
        note: String,
    ): PropertyClaim {
        val body = JSONObject()
            .put("label", label.trim())
            .put("address", address.trim())
            .put("branchId", branchId)
            .put("waterCustomerNumber", customer.trim().ifBlank { JSONObject.NULL })
            .put("note", note.trim().ifBlank { JSONObject.NULL })
        return mapClaim(ApiClient.jsonObject(ApiClient.request("/property-claims", "POST", token, body)))
    }

    private fun mapClaim(dto: JSONObject) = PropertyClaim(
        id = dto.getString("id"),
        reference = dto.getString("reference"),
        label = dto.optString("label"),
        address = dto.optString("address"),
        branchName = dto.optString("branchName"),
        waterCustomerNumber = dto.optString("waterCustomerNumber"),
        status = dto.optString("status", "pending"),
        decisionNote = dto.optString("decisionNote"),
    )

    suspend fun followUp(token: String, reference: String, reason: String, message: String) {
        ApiClient.request(
            "/cases/${reference.encode()}/follow-ups",
            "POST",
            token,
            JSONObject().put("reason", reason.trim()).put("message", message.trim()),
        )
    }

    suspend fun escalate(token: String, reference: String, reason: String) {
        ApiClient.request(
            "/cases/${reference.encode()}/escalations",
            "POST",
            token,
            JSONObject().put("reason", reason.trim()),
        )
    }

    suspend fun openEscalations(token: String): Set<String> {
        val array = ApiClient.jsonArray(ApiClient.request("/escalations", token = token))
        return (0 until array.length()).mapNotNull { index ->
            val item = array.getJSONObject(index)
            if (item.optString("status") == "resolved") null else item.optString("reference")
        }.toSet()
    }

    suspend fun provideInformation(token: String, reference: String, response: String) {
        ApiClient.request(
            "/cases/${reference.encode()}/information-responses",
            "POST",
            token,
            JSONObject().put("response", response.trim()),
        )
    }

    suspend fun notifications(token: String, cases: List<WaterCase>): List<WaterNotice> {
        val array = ApiClient.jsonArray(ApiClient.request("/notifications", token = token))
        val byId = cases.associateBy { it.id }
        return (0 until array.length()).map { index ->
            array.getJSONObject(index).let {
                WaterNotice(
                    id = it.getString("id"),
                    title = it.optString("title"),
                    body = it.optString("body"),
                    reference = byId[it.optString("caseId")]?.reference.orEmpty(),
                    date = formatApiDate(it.optString("createdAt")),
                    read = !it.isNull("readAt") && it.optString("readAt").isNotBlank(),
                )
            }
        }
    }

    suspend fun markRead(token: String, id: String) {
        ApiClient.request("/notifications/${id.encode()}", "PATCH", token)
    }

    private fun mapCase(dto: JSONObject, labels: Map<String, String>, description: String = ""): WaterCase {
        val kind = if (dto.optString("kind") == "complaint") CaseKind.Complaint else CaseKind.Service
        val statusCode = dto.optString("status")
        return WaterCase(
            reference = dto.getString("reference"),
            category = categoryName(dto.optString("categoryCode")),
            kind = kind,
            status = mapStatus(statusCode),
            date = formatApiDate(dto.optString("submittedAt")),
            location = labels[dto.optString("propertyId")] ?: "Linked property",
            description = description,
            update = statusUpdate(statusCode),
            overdue = statusCode !in setOf("resolved", "closed", "rejected"),
            id = dto.optString("id"),
            propertyId = dto.optString("propertyId"),
            apiStatus = statusCode,
        )
    }
}

internal fun parseCatalog(array: JSONArray): List<CatalogCategory> = (0 until array.length()).mapNotNull { index ->
    val dto = array.getJSONObject(index)
    val active = when {
        dto.has("isActive") -> dto.optBoolean("isActive", true)
        dto.has("active") -> dto.optBoolean("active", true)
        else -> true
    }
    if (!active) return@mapNotNull null
    val code = dto.getString("code")
    val kind = if (dto.optString("kind") == "complaint") CaseKind.Complaint else CaseKind.Service
    val mapped = categoryName(code)
    val apiName = dto.optJSONObject("name")?.optString("en").orEmpty()
    val key = if (mapped != code.replace('_', ' ')) mapped else apiName.ifBlank { mapped }
    CatalogCategory(code, kind, key, dto.optString("icon"))
}.ifEmpty { fallbackCatalog() }

internal fun categoryCode(name: String, kind: CaseKind, catalog: List<CatalogCategory> = emptyList()): String {
    catalog.firstOrNull { it.key == name }?.let { return it.code }
    return when (name) {
    "New Water Connection" -> "new_connection"
    "Water-Meter Inspection" -> "meter_inspection"
    "Water-Meter Replacement" -> "meter_replacement"
    "Water Reconnection" -> "reconnection"
    "Service Delay" -> "service_delay"
    "Unusual Meter Reading" -> "unusual_meter_reading"
    "Payment Discrepancy" -> "payment_discrepancy"
    "Other Service-Related Complaint" -> "other_complaint"
    "New Sewerage Connection" -> "new_sewerage_connection"
    "Sewerage Blockage / Overflow" -> "sewerage_blockage"
    "Sewerage Line Inspection" -> "sewerage_line_inspection"
    else -> if (kind == CaseKind.Complaint) "other_complaint" else "new_connection"
    }
}

internal fun categoryName(code: String): String = when (code) {
    "new_connection" -> "New Water Connection"
    "meter_inspection" -> "Water-Meter Inspection"
    "meter_replacement" -> "Water-Meter Replacement"
    "reconnection" -> "Water Reconnection"
    "service_delay" -> "Service Delay"
    "unusual_meter_reading" -> "Unusual Meter Reading"
    "payment_discrepancy" -> "Payment Discrepancy"
    "other_complaint" -> "Other Service-Related Complaint"
    "new_sewerage_connection" -> "New Sewerage Connection"
    "sewerage_blockage" -> "Sewerage Blockage / Overflow"
    "sewerage_line_inspection" -> "Sewerage Line Inspection"
    else -> code.replace('_', ' ')
}

internal fun mapStatus(status: String): CaseStatus = when (status) {
    "awaiting_information" -> CaseStatus.NeedsInformation
    "resolved", "closed", "rejected" -> CaseStatus.Completed
    else -> CaseStatus.Review
}

internal fun statusUpdate(status: String): String = when (status) {
    "submitted" -> "Your submission has been received and is awaiting review."
    "under_review" -> "Your submission is being reviewed."
    "awaiting_information" -> "Please provide the requested details so the review can continue."
    "assigned" -> "Your request has been assigned."
    "in_progress" -> "Service work is in progress."
    "resolved" -> "Your request has been resolved."
    "closed" -> "Your request is complete."
    "rejected" -> "Your request was rejected."
    else -> "Your submission is being reviewed."
}

internal fun formatApiDate(value: String): String = runCatching {
    val parsed = SimpleDateFormat("yyyy-MM-dd", Locale.ENGLISH).parse(value.take(10))
    SimpleDateFormat("dd MMM yyyy", Locale.ENGLISH).format(parsed!!)
}.getOrDefault(value.ifBlank { today() })

private fun String.encode() = java.net.URLEncoder.encode(this, Charsets.UTF_8.name())
