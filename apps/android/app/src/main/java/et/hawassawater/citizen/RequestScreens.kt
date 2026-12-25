package et.hawassawater.citizen

import android.content.Context
import android.net.Uri
import android.provider.OpenableColumns
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@Composable internal fun ChooseServiceScreen(selected: String, onSelect: (String) -> Unit, onBack: () -> Unit, onContinue: () -> Unit) {
    PageLayout("New service request", onBack, footer = {
        Button(onContinue, Modifier.fillMaxWidth().heightIn(min = 52.dp), shape = WaterShape) { Spacer(Modifier.width(20.dp)); Text("Continue", Modifier.weight(1f), textAlign = TextAlign.Center); Icon(Icons.AutoMirrored.Outlined.ArrowForward, null, Modifier.size(20.dp)) }
        Text("$selected selected", Modifier.fillMaxWidth(), color = WaterMuted, style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.Center)
    }) {
        PageHeading("How can we help?", "Choose the water service you need.\nYou can review the details before sending.")
        serviceNames.forEachIndexed { index, service ->
            Surface(Modifier.fillMaxWidth().clip(WaterShape).selectable(selected == service, onClick = { onSelect(service) }, role = Role.RadioButton), color = if (selected == service) Color(0xFFE8F4F8) else Color.White, shape = WaterShape, border = BorderStroke(1.dp, if (selected == service) WaterBlue else WaterBorder)) {
                Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(13.dp)) {
                    Box(Modifier.size(42.dp).background(WaterPale, RoundedCornerShape(12.dp)), contentAlignment = Alignment.Center) { Icon(serviceIcons[index], null, Modifier.size(24.dp), tint = if (selected == service) WaterBlue else WaterTeal) }
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) { Text(service, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold); Text(serviceDescriptions[index], color = WaterMuted, style = MaterialTheme.typography.bodySmall) }
                    RadioButton(selected == service, null, modifier = Modifier.size(22.dp))
                }
            }
        }
        InfoNote("Have a service issue instead?\nUse Submit Complaint from Home.")
    }
}

@Composable internal fun CaseFormScreen(store: CitizenStore, kind: CaseKind, initialService: String, onBack: () -> Unit, onSubmitted: (WaterCase) -> Unit) {
    val complaint = kind == CaseKind.Complaint
    var category by rememberSaveable { mutableStateOf(if (complaint) complaintCategories.first() else initialService) }
    var account by rememberSaveable { mutableStateOf("") }
    var location by rememberSaveable { mutableStateOf(store.profile.location) }
    var propertyId by rememberSaveable { mutableStateOf(store.properties.firstOrNull()?.id.orEmpty()) }
    var description by rememberSaveable { mutableStateOf("") }
    var linked by rememberSaveable { mutableStateOf("") }
    var attachment by rememberSaveable { mutableStateOf("") }
    var attachmentError by rememberSaveable { mutableStateOf<String?>(null) }
    var attachmentBusy by remember { mutableStateOf(false) }
    var attempted by rememberSaveable { mutableStateOf(false) }
    var submitError by rememberSaveable { mutableStateOf<String?>(null) }
    var submitting by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val minDescription = if (store.liveApi) 12 else 10
    val descriptionError = if (attempted && description.trim().length < minDescription) "Describe what happened (at least $minDescription characters)." else null
    val locationError = if (attempted && !store.liveApi && !complaint && location.isBlank()) "Enter the service location." else null
    val propertyError = if (attempted && store.liveApi && propertyId.isBlank()) "A linked household property is required." else null
    PageLayout(if (complaint) "Submit complaint" else "Service request", onBack, footer = {
        PrimaryAction(if (submitting) "Sending…" else if (complaint) "Submit Complaint" else "Submit Request", {
            attempted = true
            if ((store.liveApi || complaint || location.isNotBlank()) && description.trim().length >= minDescription && attachmentError == null && !attachmentBusy && (!store.liveApi || propertyId.isNotBlank())) {
                if (!store.liveApi) onSubmitted(store.submit(category, kind, if (complaint) store.profile.location else location, description, attachment, linked, account))
                else scope.launch {
                    submitting = true
                    submitError = null
                    try { onSubmitted(store.submitLive(category, kind, propertyId, description, linked)) }
                    catch (cause: Exception) { submitError = cause.message ?: "Unable to submit this request." }
                    finally { submitting = false }
                }
            }
        }, enabled = !attachmentBusy && !submitting)
        Text(if (complaint) "Your complaint gets its own reference number." else "You will receive a unique reference number.", Modifier.fillMaxWidth(), textAlign = TextAlign.Center, color = WaterMuted, style = MaterialTheme.typography.bodySmall)
    }) {
        PageHeading(if (complaint) "We're here to listen" else "Request a water service", if (complaint) "You do not need an existing service request." else "Your contact details come from your profile.")
        if (submitError != null) InfoNote(submitError!!, error = true)
        if (store.liveApi && store.properties.isEmpty()) InfoNote("No water-service property is linked to your household yet. Ask the branch to link a property before submitting.", error = true)
        if (attempted && (descriptionError != null || locationError != null || attachmentError != null || propertyError != null)) InfoNote("Check the highlighted fields to continue.", error = true)
        if (complaint) {
            Text("Complaint category *", style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
            complaintCategories.chunked(2).forEach { pair -> Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) { pair.forEach { option ->
                Surface(Modifier.weight(1f).clip(RoundedCornerShape(12.dp)).selectable(category == option, role = Role.RadioButton, onClick = { category = option }), color = if (category == option) WaterPale else Color.White, shape = RoundedCornerShape(12.dp), border = BorderStroke(1.dp, if (category == option) WaterBlue else WaterBorder)) {
                    Row(Modifier.heightIn(min = 74.dp).padding(10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        RadioButton(category == option, null, Modifier.size(18.dp)); Text(option, style = MaterialTheme.typography.bodySmall)
                    }
                }
            } } }
            SelectField("Link an existing request (optional)", linked.ifBlank { "None — submit as a new complaint" }, listOf("None — submit as a new complaint") + store.cases.filter { it.kind == CaseKind.Service }.map { it.reference }) { linked = if (it.startsWith("None")) "" else it }
        } else {
            SelectField("Service type *", category, serviceNames) { category = it }
            Field("Customer / account number (if applicable)", account, { account = it }, "Not required for a new connection")
            if (!store.liveApi) Field("Service location *", location, { location = it }, "Sub-city, kebele and nearby landmark", error = locationError)
        }
        if (store.liveApi && store.properties.isNotEmpty()) {
            val selected = store.properties.firstOrNull { it.id == propertyId } ?: store.properties.first()
            SelectField("Property *", selected.label.ifBlank { selected.address }, store.properties.map { it.label.ifBlank { it.address } }) { label ->
                propertyId = store.properties.first { it.label.ifBlank { it.address } == label }.id
            }
        }
        Field("Description *", description, { description = it }, if (complaint) "Explain what happened" else "Describe the service you need", error = descriptionError, lines = 3)
        AttachmentPicker(attachment, attachmentError, attachmentBusy, onChange = { attachment = it; attachmentError = null }, onError = { attachmentError = it }, onBusy = { attachmentBusy = it })
        InfoNote(if (complaint) "Meter-reading and payment issues are reported here. No readings or payments are managed in the app." else "Required fields are marked *. No payment is collected in this app.")
        DemoLabel(store.liveApi)
    }
}

@Composable internal fun SelectField(label: String, selected: String, options: List<String>, onSelect: (String) -> Unit) {
    var expanded by remember { mutableStateOf(false) }
    Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
        Text(label, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
        Box {
            Surface(onClick = { expanded = true }, color = Color.White, shape = RoundedCornerShape(11.dp), border = BorderStroke(1.dp, WaterBorder)) {
                Row(Modifier.fillMaxWidth().heightIn(min = 54.dp).padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(selected, Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium)
                    Icon(Icons.Outlined.ExpandMore, "Choose $label", Modifier.size(20.dp), tint = WaterMuted)
                }
            }
            DropdownMenu(expanded, { expanded = false }) { options.forEach { option -> DropdownMenuItem(text = { Text(option, style = MaterialTheme.typography.bodyMedium) }, onClick = { onSelect(option); expanded = false }) } }
        }
    }
}

@Composable internal fun AttachmentPicker(name: String, error: String?, busy: Boolean, onChange: (String) -> Unit, onError: (String) -> Unit, onBusy: (Boolean) -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) scope.launch {
            onBusy(true)
            try {
                val fileName = withContext(Dispatchers.IO) { validateAttachment(context, uri) }
                onChange(fileName)
            } catch (e: Exception) { onError(e.message ?: "Couldn't open this file. Please choose another.") }
            finally { onBusy(false) }
        }
    }
    Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
        Text("Supporting attachment (optional)", style = MaterialTheme.typography.bodyMedium)
        Surface(onClick = { if (!busy) launcher.launch(arrayOf("image/jpeg", "image/png", "application/pdf")) }, color = Color.White, shape = RoundedCornerShape(12.dp), border = BorderStroke(1.dp, if (error == null) WaterBorder else WaterDanger)) {
            Row(Modifier.fillMaxWidth().padding(15.dp), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(if (name.isBlank()) Icons.Outlined.FileUpload else Icons.Outlined.Description, null, tint = WaterBlue)
                Column(Modifier.weight(1f)) {
                    Text(if (busy) "Checking attachment…" else name.ifBlank { "Add photo or document" }, style = MaterialTheme.typography.bodyMedium, color = WaterBlue)
                    Text(if (name.isBlank()) "JPG, PNG or PDF · Maximum 5 MB" else "Selected for this device-local demo", style = MaterialTheme.typography.bodySmall, color = WaterMuted)
                }
            }
        }
        if (name.isNotBlank()) TextButton({ onChange("") }) { Text("Remove attachment", style = MaterialTheme.typography.bodySmall) }
        if (error != null) Text(error, color = WaterDanger, style = MaterialTheme.typography.bodySmall)
    }
}

private fun validateAttachment(context: Context, uri: Uri): String {
    val resolver = context.contentResolver
    require(resolver.getType(uri) in listOf("image/jpeg", "image/png", "application/pdf")) { "Choose a JPG, PNG or PDF file." }
    var name = "Attachment"
    resolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE), null, null, null)?.use { cursor ->
        if (cursor.moveToFirst()) {
            name = cursor.getString(0) ?: name
            if (!cursor.isNull(1)) require(cursor.getLong(1) <= 5 * 1024 * 1024) { "File too large. Choose a file smaller than 5 MB." }
        }
    }
    // Providers may omit or misreport SIZE. Bound the actual stream too.
    resolver.openInputStream(uri)?.use { input ->
        val buffer = ByteArray(8192)
        var bytes = 0
        while (true) {
            val count = input.read(buffer)
            if (count < 0) break
            bytes += count
            require(bytes <= 5 * 1024 * 1024) { "File too large. Choose a file smaller than 5 MB." }
        }
        require(bytes > 0) { "The selected file is empty." }
    } ?: error("Couldn't open this file. Please choose another.")
    return name
}

@Composable internal fun FollowUpScreen(row: WaterCase, onBack: () -> Unit, live: Boolean = false, onSend: (String, String, Boolean) -> Unit) {
    var reason by rememberSaveable { mutableStateOf("Expected update date has passed") }
    var message by rememberSaveable { mutableStateOf("") }
    var attempted by rememberSaveable { mutableStateOf(false) }
    fun send(escalate: Boolean) { attempted = true; if (CaseRules.validDescription(message)) onSend(reason.trim(), message.trim(), escalate) }
    PageLayout("Follow up / Escalate", onBack, footer = {
        PrimaryAction("Send Follow-up", { send(false) })
        if (CaseRules.canEscalate(row)) SecondaryAction("Request Escalation", { send(true) })
    }) {
        PageHeading("Ask for an update")
        Text("${row.category}\n${row.reference}", color = WaterBlue, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
        InfoNote(if (row.escalated) "An escalation is already open for this request. You can still add a follow-up." else "An update was expected for this request. You can send a follow-up or ask for escalation.")
        Field("Reason", reason, { reason = it })
        Field("Message *", message, { message = it }, "Please share an update on my request…", error = if (attempted && !CaseRules.validDescription(message)) "Enter a message of at least 10 characters." else null, lines = 4)
        WhiteCard { Text("When should I escalate?", style = MaterialTheme.typography.titleMedium); Text("If the expected update date has passed and you still need help, request a further review. You can track the outcome here.", style = MaterialTheme.typography.bodyMedium, color = WaterMuted) }
        DemoLabel(live)
    }
}

@Composable internal fun InformationScreen(row: WaterCase, onBack: () -> Unit, live: Boolean = false, onSend: (String, String) -> Unit) {
    var message by rememberSaveable { mutableStateOf("") }
    var name by rememberSaveable { mutableStateOf("") }
    var error by rememberSaveable { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    var attempted by rememberSaveable { mutableStateOf(false) }
    PageLayout("Provide information", onBack, footer = { PrimaryAction("Send Information", {
        attempted = true
        if (CaseRules.validDescription(message) && error == null) onSend(message, name)
    }, enabled = !busy) }) {
        PageHeading("A little more detail")
        Text("${row.category}\n${row.reference}", color = WaterBlue, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
        InfoNote(row.update)
        Field("Your message *", message, { message = it }, "Add the details requested by the service office", error = if (attempted && !CaseRules.validDescription(message)) "Enter at least 10 characters." else null, lines = 4)
        AttachmentPicker(name, error, busy, { name = it; error = null }, { error = it }, { busy = it })
        Text(if (live) "Your response will be added to this request's updates." else "Your response will be added to this demo request's updates.", color = WaterMuted, style = MaterialTheme.typography.bodyMedium)
        DemoLabel(live)
    }
}

@Composable internal fun EditProfileScreen(profile: ContactProfile, onBack: () -> Unit, onSave: (ContactProfile) -> Unit) {
    var name by rememberSaveable { mutableStateOf(profile.name) }
    var phone by rememberSaveable { mutableStateOf(profile.phone) }
    var location by rememberSaveable { mutableStateOf(profile.location) }
    var attempted by rememberSaveable { mutableStateOf(false) }
    val validPhone = phone.isBlank() || phone.matches(Regex("\\+?[0-9 ()-]{7,20}"))
    PageLayout("Edit profile", onBack, footer = { PrimaryAction("Save Changes", { attempted = true; if (name.isNotBlank() && validPhone) onSave(ContactProfile(name.trim(), profile.email, phone.trim(), location.trim())) }) }) {
        PageHeading("Keep your details up to date", "These demo contact details are stored on this device.")
        Field("Full Name *", name, { name = it }, "Enter your full name", error = if (attempted && name.isBlank()) "Enter your name." else null)
        Field("Email", profile.email, {}, readOnly = true)
        Field("Phone Number", phone, { phone = it }, "+251 9XX XXX XXX", error = if (attempted && !validPhone) "Enter a valid phone number." else null)
        Field("Sub-city / Kebele", location, { location = it }, "Tabor · Kebele 05")
        InfoNote("Updating your contact profile does not change the location of requests already submitted. Manage your verified email and password in Account & security.")
    }
}
