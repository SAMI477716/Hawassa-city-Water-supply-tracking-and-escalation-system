package et.hawassawater.citizen

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

enum class CaseKind { Service, Complaint }
enum class CaseStatus(val label: String) { Review("In review"), NeedsInformation("Information needed"), Completed("Completed") }
data class WaterCase(
    val reference: String,
    val category: String,
    val kind: CaseKind = CaseKind.Service,
    val status: CaseStatus = CaseStatus.Review,
    val date: String = today(),
    val location: String = "Tabor · Kebele 05",
    val description: String = "",
    val attachment: String = "",
    val linkedReference: String = "",
    val update: String = "Your submission has been received and is awaiting review.",
    val overdue: Boolean = false,
    val escalated: Boolean = false,
    val accountNumber: String = "",
    val id: String = "",
    val propertyId: String = "",
    val apiStatus: String = "",
)

data class WaterNotice(val id: String, val title: String, val body: String, val reference: String, val date: String, val read: Boolean = false)
data class ContactProfile(val name: String = "Citizen", val email: String = "", val phone: String = "", val location: String = "")
data class ServiceBranch(val id: String, val code: String, val name: String)
data class PropertyClaim(
    val id: String,
    val reference: String,
    val label: String,
    val address: String,
    val branchName: String = "",
    val waterCustomerNumber: String = "",
    val status: String = "pending",
    val decisionNote: String = "",
)
data class PickedAttachment(val name: String, val uri: String, val contentType: String)
data class CatalogCategory(
    val code: String,
    val kind: CaseKind,
    val key: String,
    val icon: String = "",
)

val serviceNames = listOf(
    "New Water Connection",
    "Water-Meter Inspection",
    "Water-Meter Replacement",
    "Water Reconnection",
    "New Sewerage Connection",
    "Sewerage Blockage / Overflow",
    "Sewerage Line Inspection",
)
val serviceDescriptions = listOf(
    "Apply for a new water connection for your home or property.",
    "Request a check for an inaccurate or faulty water meter.",
    "Replace a damaged or nonworking water meter.",
    "Restore a previously disconnected water supply.",
    "Connect a property to the sewerage network.",
    "Report a blocked or overflowing sewerage line.",
    "Request an inspection of a sewerage line.",
)
val complaintCategories = listOf("Service Delay", "Unusual Meter Reading", "Payment Discrepancy", "Other Service-Related Complaint")

fun fallbackCatalog(): List<CatalogCategory> {
    val services = listOf(
        "new_connection" to "New Water Connection",
        "meter_inspection" to "Water-Meter Inspection",
        "meter_replacement" to "Water-Meter Replacement",
        "reconnection" to "Water Reconnection",
        "new_sewerage_connection" to "New Sewerage Connection",
        "sewerage_blockage" to "Sewerage Blockage / Overflow",
        "sewerage_line_inspection" to "Sewerage Line Inspection",
    ).map { CatalogCategory(it.first, CaseKind.Service, it.second) }
    val complaints = listOf(
        "service_delay" to "Service Delay",
        "unusual_meter_reading" to "Unusual Meter Reading",
        "payment_discrepancy" to "Payment Discrepancy",
        "other_complaint" to "Other Service-Related Complaint",
    ).map { CatalogCategory(it.first, CaseKind.Complaint, it.second) }
    return services + complaints
}

fun today(): String = SimpleDateFormat("dd MMM yyyy", Locale.ENGLISH).format(Date())
fun newReference(kind: CaseKind): String = "HW-${if (kind == CaseKind.Complaint) "C-" else ""}${SimpleDateFormat("yyyy", Locale.ENGLISH).format(Date())}-${UUID.randomUUID().toString().take(8).uppercase()}"

object CaseRules {
    fun validDescription(value: String) = value.trim().length >= 10
    fun validService(location: String, description: String) = location.isNotBlank() && validDescription(description)
    fun validClaim(label: String, address: String, branchId: String) =
        label.trim().length in 2..100 && address.trim().length in 8..500 && branchId.isNotBlank()
    fun filter(cases: List<WaterCase>, query: String, kind: CaseKind?, localizedCategory: (String) -> String = { it }): List<WaterCase> = cases.filter {
        val q = query.trim()
        (kind == null || it.kind == kind) && (
            q.isEmpty() ||
                it.reference.contains(q, true) ||
                it.category.contains(q, true) ||
                localizedCategory(it.category).contains(q, true)
            )
    }
    fun canFollowUp(case: WaterCase) = case.status != CaseStatus.Completed && (case.overdue || case.apiStatus.isNotBlank())
    fun canEscalate(case: WaterCase) = canFollowUp(case) && !case.escalated
    fun provideInformation(case: WaterCase, message: String): WaterCase {
        require(case.status == CaseStatus.NeedsInformation && validDescription(message))
        return case.copy(status = CaseStatus.Review, update = "Your additional information was received: ${message.trim()}")
    }
}

fun sampleCases() = listOf(
    WaterCase("HW-C-2026-0058", "Unusual Meter Reading", CaseKind.Complaint, date = "21 Nov 2026", description = "My meter reading is much higher than usual, although our household usage has not changed.", update = "We received your concern and will review the meter-reading discrepancy."),
    WaterCase("HW-2026-0142", serviceNames[0], date = "18 Nov 2026", description = "Please connect my home to the water supply. The property is near Tabor primary school.", update = "Your location details are being reviewed. An update was expected by 20 Nov.", overdue = true),
    WaterCase("HW-2026-0097", serviceNames[1], status = CaseStatus.NeedsInformation, date = "12 Nov 2026", update = "Please upload a clear photo of the meter so we can continue reviewing your request."),
    WaterCase("HW-2026-0071", serviceNames[3], status = CaseStatus.Completed, date = "05 Nov 2026", update = "Your water reconnection request is complete. Thank you for your patience."),
)
fun sampleNotices() = listOf(
    WaterNotice("info", "Additional information needed", "Please add a clear photo of your meter.", "HW-2026-0097", "Today, 08:30"),
    WaterNotice("complaint", "Complaint received", "Your meter-reading complaint is in review.", "HW-C-2026-0058", "Today, 09:15"),
    WaterNotice("request", "Request updated", "Your connection request is now in review.", "HW-2026-0142", "19 Nov, 14:10"),
    WaterNotice("complete", "Service completed", "Your water supply has been reconnected.", "HW-2026-0071", "19 Nov, 16:00", read = true),
)
