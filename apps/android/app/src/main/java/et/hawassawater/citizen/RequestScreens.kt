@file:OptIn(ExperimentalMaterial3Api::class)

package et.hawassawater.citizen

import android.content.Context
import android.content.Intent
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

@Composable internal fun ChooseServiceScreen(services: List<String>, selected: String, onSelect: (String) -> Unit, onBack: () -> Unit, onContinue: () -> Unit) {
    val copy = LocalCopy.current
    val p = P
    PageLayout(copy.chooseTitle, onBack, footer = {
        Button(onContinue, Modifier.fillMaxWidth().heightIn(min = 52.dp), shape = WaterShape, colors = ButtonDefaults.buttonColors(containerColor = p.navy, contentColor = if (p.isDark) p.onNavy else Color.White)) { Spacer(Modifier.width(20.dp)); Text(copy.continueBtn, Modifier.weight(1f), textAlign = TextAlign.Center); Icon(Icons.AutoMirrored.Outlined.ArrowForward, null, Modifier.size(20.dp)) }
        Text(copy.selectedLine(copy.category(selected)), Modifier.fillMaxWidth(), color = p.muted, style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.Center)
    }) {
        PageHeading(copy.chooseHeading, copy.chooseSub)
        services.forEach { service ->
            Surface(Modifier.fillMaxWidth().clip(WaterShape).selectable(selected == service, onClick = { onSelect(service) }, role = Role.RadioButton), color = if (selected == service) p.pale else p.surface, shape = WaterShape, border = BorderStroke(1.dp, if (selected == service) p.teal else p.border)) {
                Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(13.dp)) {
                    Box(Modifier.size(42.dp).background(p.pale, RoundedCornerShape(12.dp)), contentAlignment = Alignment.Center) { Icon(categoryIcon(service), null, Modifier.size(24.dp), tint = if (selected == service) p.navy else p.teal) }
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) { Text(copy.category(service), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, color = p.ink); Text(copy.serviceHelp(service), color = p.muted, style = MaterialTheme.typography.bodyMedium) }
                    RadioButton(
                        selected = selected == service,
                        onClick = { onSelect(service) },
                        modifier = Modifier.size(22.dp),
                        colors = RadioButtonDefaults.colors(selectedColor = p.teal, unselectedColor = p.muted),
                    )
                }
            }
        }
        InfoNote(copy.complaintInstead)
    }
}

@Composable internal fun CaseFormScreen(store: CitizenStore, kind: CaseKind, initialService: String, onBack: () -> Unit, onProperties: () -> Unit = {}, onSubmitted: (WaterCase) -> Unit) {
    val copy = LocalCopy.current
    val context = LocalContext.current
    val complaint = kind == CaseKind.Complaint
    val serviceOptions = store.serviceKeys()
    val complaintOptions = store.complaintKeys()
    var category by rememberSaveable { mutableStateOf(if (complaint) complaintOptions.first() else initialService) }
    LaunchedEffect(initialService) {
        if (!complaint && initialService in serviceOptions) category = initialService
    }
    var account by rememberSaveable { mutableStateOf("") }
    var location by rememberSaveable { mutableStateOf(store.profile.location) }
    var propertyId by rememberSaveable { mutableStateOf(store.properties.firstOrNull()?.id.orEmpty()) }
    var description by rememberSaveable { mutableStateOf("") }
    var linked by rememberSaveable { mutableStateOf("") }
    var attachment by rememberSaveable { mutableStateOf("") }
    var attachmentUri by rememberSaveable { mutableStateOf("") }
    var attachmentType by rememberSaveable { mutableStateOf("") }
    var stagedIds by remember { mutableStateOf(listOf<String>()) }
    var attachmentError by rememberSaveable { mutableStateOf<String?>(null) }
    var attachmentBusy by remember { mutableStateOf(false) }
    var attempted by rememberSaveable { mutableStateOf(false) }
    var submitError by rememberSaveable { mutableStateOf<String?>(null) }
    var submitting by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val minDescription = if (store.liveApi) 12 else 10
    val descriptionError = if (attempted && description.trim().length < minDescription) copy.describeMin(minDescription) else null
    val locationError = if (attempted && !store.liveApi && !complaint && location.isBlank()) copy.enterLocation else null
    val propertyError = if (attempted && store.liveApi && propertyId.isBlank()) copy.propertyRequired else null
    PageLayout(if (complaint) copy.submitComplaintTitle else copy.serviceRequestTitle, onBack, footer = {
        PrimaryAction(if (submitting) copy.sending else if (complaint) copy.submitComplaint else copy.submitRequest, {
            attempted = true
            if ((store.liveApi || complaint || location.isNotBlank()) && description.trim().length >= minDescription && attachmentError == null && !attachmentBusy && (!store.liveApi || propertyId.isNotBlank())) {
                if (!store.liveApi) onSubmitted(store.submit(category, kind, if (complaint) store.profile.location else location, description, attachment, linked, account))
                else scope.launch {
                    submitting = true
                    submitError = null
                    try {
                        val ids = stagedIds.toMutableList()
                        if (attachmentUri.isNotBlank() && ids.isEmpty()) {
                            ids += store.uploadEvidence(context, Uri.parse(attachmentUri), attachment, attachmentType)
                            stagedIds = ids
                        }
                        onSubmitted(store.submitLive(category, kind, propertyId, description, linked, ids))
                    } catch (cause: Exception) { submitError = cause.message ?: copy.submitCaseError }
                    finally { submitting = false }
                }
            }
        }, enabled = !attachmentBusy && !submitting)
        Text(if (complaint) copy.complaintRefNote else copy.serviceRefNote, Modifier.fillMaxWidth(), textAlign = TextAlign.Center, color = P.muted, style = MaterialTheme.typography.bodySmall)
    }) {
        PageHeading(if (complaint) copy.complaintListen else copy.requestWater, if (complaint) copy.complaintListenSub else copy.requestWaterSub)
        if (submitError != null) InfoNote(submitError!!, error = true)
        if (store.liveApi && store.properties.isEmpty()) {
            InfoNote(copy.noProperty, error = true)
            SecondaryAction(copy.properties, onProperties)
        }
        if (attempted && (descriptionError != null || locationError != null || attachmentError != null || propertyError != null)) InfoNote(copy.checkFields, error = true)
        if (complaint) {
            Text(copy.complaintCategory, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
            complaintOptions.chunked(2).forEach { pair -> Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) { pair.forEach { option ->
                Surface(Modifier.weight(1f).clip(RoundedCornerShape(12.dp)).selectable(category == option, role = Role.RadioButton, onClick = { category = option }), color = if (category == option) P.pale else P.surface, shape = RoundedCornerShape(12.dp), border = BorderStroke(1.dp, if (category == option) P.teal else P.border)) {
                    Row(Modifier.heightIn(min = 74.dp).padding(10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        RadioButton(category == option, null, Modifier.size(20.dp)); Text(copy.category(option), style = MaterialTheme.typography.bodyMedium)
                    }
                }
            } } }
            SelectField(copy.linkExisting, linked.ifBlank { copy.noneLinked }, listOf(copy.noneLinked) + store.cases.filter { it.kind == CaseKind.Service }.map { it.reference }) { linked = if (it == copy.noneLinked) "" else it }
        } else {
            SelectField(copy.serviceType, category, serviceOptions, optionLabel = copy::category) { category = it }
            Field(copy.accountNumber, account, { account = it }, copy.accountHint)
            if (!store.liveApi) Field(copy.serviceLocationStar, location, { location = it }, copy.locationHint, error = locationError)
        }
        if (store.liveApi && store.properties.isNotEmpty()) {
            val selected = store.properties.firstOrNull { it.id == propertyId } ?: store.properties.first()
            SelectField(copy.propertyStar, selected.label.ifBlank { selected.address }, store.properties.map { it.label.ifBlank { it.address } }) { label ->
                propertyId = store.properties.first { it.label.ifBlank { it.address } == label }.id
            }
        }
        Field(copy.descriptionStar, description, { description = it }, if (complaint) copy.explainHappened else copy.describeNeed, error = descriptionError, lines = 3)
        AttachmentPicker(attachment, attachmentError, attachmentBusy, live = store.liveApi, onChange = { picked ->
            attachment = picked?.name.orEmpty()
            attachmentUri = picked?.uri.orEmpty()
            attachmentType = picked?.contentType.orEmpty()
            stagedIds = emptyList()
            attachmentError = null
        }, onError = { attachmentError = it }, onBusy = { attachmentBusy = it })
        InfoNote(if (complaint) copy.complaintBillingNote else copy.serviceRequiredNote)
        DemoLabel(store.liveApi)
    }
}

@Composable internal fun SelectField(
    label: String,
    selected: String,
    options: List<String>,
    optionLabel: (String) -> String = { it },
    onSelect: (String) -> Unit,
) {
    var expanded by remember { mutableStateOf(false) }
    val selectedLabel = optionLabel(selected)
    Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
        Text(label, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
        ExposedDropdownMenuBox(expanded, onExpandedChange = { expanded = it }) {
            Surface(
                onClick = { expanded = true },
                modifier = Modifier.menuAnchor().fillMaxWidth(),
                color = P.surface,
                shape = RoundedCornerShape(11.dp),
                border = BorderStroke(1.dp, P.border),
            ) {
                Row(Modifier.fillMaxWidth().heightIn(min = 54.dp).padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(selectedLabel, Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium, color = P.ink)
                    ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded)
                }
            }
            ExposedDropdownMenu(
                expanded,
                { expanded = false },
                modifier = Modifier.exposedDropdownSize(matchAnchorWidth = true),
                containerColor = P.surface,
            ) {
                options.forEach { option ->
                    DropdownMenuItem(
                        text = { Text(optionLabel(option), style = MaterialTheme.typography.bodyMedium, color = P.ink) },
                        onClick = { onSelect(option); expanded = false },
                        contentPadding = ExposedDropdownMenuDefaults.ItemContentPadding,
                    )
                }
            }
        }
    }
}

@Composable internal fun AttachmentPicker(
    name: String,
    error: String?,
    busy: Boolean,
    live: Boolean = false,
    onChange: (PickedAttachment?) -> Unit,
    onError: (String) -> Unit,
    onBusy: (Boolean) -> Unit,
) {
    val copy = LocalCopy.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) scope.launch {
            onBusy(true)
            try {
                val picked = withContext(Dispatchers.IO) { validateAttachment(context, uri) }
                onChange(picked)
            } catch (e: Exception) { onError(e.message ?: "Couldn't open this file. Please choose another.") }
            finally { onBusy(false) }
        }
    }
    Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
        Text(copy.attachmentOptional, style = MaterialTheme.typography.bodyMedium)
        Surface(onClick = { if (!busy) launcher.launch(arrayOf("image/jpeg", "image/png", "application/pdf")) }, color = P.surface, shape = RoundedCornerShape(12.dp), border = BorderStroke(1.dp, if (error == null) P.border else P.danger)) {
            Row(Modifier.fillMaxWidth().padding(15.dp), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(if (name.isBlank()) Icons.Outlined.FileUpload else Icons.Outlined.Description, null, tint = P.navy)
                Column(Modifier.weight(1f)) {
                    Text(if (busy) copy.checkingFile else name.ifBlank { copy.addFile }, style = MaterialTheme.typography.bodyMedium, color = P.navy)
                    Text(if (name.isBlank()) copy.fileHint else if (live) copy.selectedLive else copy.selectedDemo, style = MaterialTheme.typography.bodySmall, color = P.muted)
                }
            }
        }
        if (name.isNotBlank()) TextButton({ onChange(null) }) { Text(copy.removeAttachment, style = MaterialTheme.typography.bodySmall) }
        if (error != null) Text(error, color = P.danger, style = MaterialTheme.typography.bodySmall)
    }
}

private fun validateAttachment(context: Context, uri: Uri): PickedAttachment {
    val resolver = context.contentResolver
    val contentType = resolver.getType(uri)
    require(contentType in listOf("image/jpeg", "image/png", "application/pdf")) { "Choose a JPG, PNG or PDF file." }
    var name = "Attachment"
    resolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE), null, null, null)?.use { cursor ->
        if (cursor.moveToFirst()) {
            name = cursor.getString(0) ?: name
            if (!cursor.isNull(1)) require(cursor.getLong(1) <= 5 * 1024 * 1024) { "File too large. Choose a file smaller than 5 MB." }
        }
    }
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
    runCatching { resolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION) }
    return PickedAttachment(name, uri.toString(), contentType ?: "application/octet-stream")
}

@Composable internal fun FollowUpScreen(row: WaterCase, onBack: () -> Unit, live: Boolean = false, onSend: (String, String, Boolean) -> Unit) {
    val copy = LocalCopy.current
    var reason by rememberSaveable { mutableStateOf("Expected update date has passed") }
    var message by rememberSaveable { mutableStateOf("") }
    var attempted by rememberSaveable { mutableStateOf(false) }
    fun send(escalate: Boolean) { attempted = true; if (CaseRules.validDescription(message)) onSend(reason.trim(), message.trim(), escalate) }
    PageLayout(copy.followUpTitle, onBack, footer = {
        PrimaryAction(copy.sendFollowUp, { send(false) })
        if (CaseRules.canEscalate(row)) SecondaryAction(copy.requestEscalation, { send(true) })
    }) {
        PageHeading(copy.askUpdate)
        Text("${copy.category(row.category)}\n${row.reference}", color = P.teal, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
        InfoNote(if (row.escalated) copy.escalationOpen else copy.followUpHint)
        Field(copy.reason, reason, { reason = it })
        Field(copy.messageStar, message, { message = it }, copy.followUpPlaceholder, error = if (attempted && !CaseRules.validDescription(message)) copy.messageMin else null, lines = 4)
        WhiteCard { Text(copy.whenEscalate, style = MaterialTheme.typography.titleMedium); Text(copy.whenEscalateBody, style = MaterialTheme.typography.bodyMedium, color = P.muted) }
        DemoLabel(live)
    }
}

@Composable internal fun InformationScreen(row: WaterCase, onBack: () -> Unit, live: Boolean = false, onSend: (String, String) -> Unit) {
    val copy = LocalCopy.current
    var message by rememberSaveable { mutableStateOf("") }
    var name by rememberSaveable { mutableStateOf("") }
    var error by rememberSaveable { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    var attempted by rememberSaveable { mutableStateOf(false) }
    PageLayout(copy.provideTitle, onBack, footer = { PrimaryAction(copy.sendInformation, {
        attempted = true
        if (CaseRules.validDescription(message) && error == null) onSend(message, name)
    }, enabled = !busy) }) {
        PageHeading(copy.aLittleMore)
        Text("${copy.category(row.category)}\n${row.reference}", color = P.teal, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
        InfoNote(if (row.apiStatus.isNotBlank()) copy.apiUpdate(row.apiStatus) else row.update)
        Field(copy.yourMessage, message, { message = it }, copy.infoPlaceholder, error = if (attempted && !CaseRules.validDescription(message)) copy.infoMessageMin else null, lines = 4)
        AttachmentPicker(name, error, busy, live = false, { name = it?.name.orEmpty(); error = null }, { error = it }, { busy = it })
        Text(if (live) copy.infoLive else copy.infoDemo, color = P.muted, style = MaterialTheme.typography.bodyMedium)
        DemoLabel(live)
    }
}

@Composable internal fun EditProfileScreen(profile: ContactProfile, onBack: () -> Unit, onSave: (ContactProfile) -> Unit) {
    val copy = LocalCopy.current
    var name by rememberSaveable { mutableStateOf(profile.name) }
    var phone by rememberSaveable { mutableStateOf(profile.phone) }
    var location by rememberSaveable { mutableStateOf(profile.location) }
    var attempted by rememberSaveable { mutableStateOf(false) }
    val validPhone = phone.isBlank() || phone.matches(Regex("\\+?[0-9 ()-]{7,20}"))
    PageLayout(copy.editProfileTitle, onBack, footer = { PrimaryAction(copy.saveChanges, { attempted = true; if (name.isNotBlank() && validPhone) onSave(ContactProfile(name.trim(), profile.email, phone.trim(), location.trim())) }) }) {
        PageHeading(copy.keepDetails)
        Field(copy.fullName, name, { name = it }, copy.namePlaceholder, error = if (attempted && name.isBlank()) copy.enterName else null)
        Field(copy.email, profile.email, {}, readOnly = true)
        Field(copy.phoneNumber, phone, { phone = it }, copy.phonePlaceholder, error = if (attempted && !validPhone) copy.validPhone else null)
        Field(copy.subcity, location, { location = it }, copy.locationPlaceholder)
        InfoNote(copy.profileNote)
    }
}

@Composable internal fun PropertiesScreen(store: CitizenStore, onBack: () -> Unit) {
    val copy = LocalCopy.current
    val scope = rememberCoroutineScope()
    var open by rememberSaveable { mutableStateOf(false) }
    var label by rememberSaveable { mutableStateOf("") }
    var address by rememberSaveable { mutableStateOf("") }
    var branchId by rememberSaveable { mutableStateOf("") }
    var customer by rememberSaveable { mutableStateOf("") }
    var note by rememberSaveable { mutableStateOf("") }
    var attempted by rememberSaveable { mutableStateOf(false) }
    var error by rememberSaveable { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    LaunchedEffect(store.liveApi) {
        if (store.liveApi) runCatching { store.loadClaims() }.onFailure { error = it.message ?: copy.loadClaimsError }
    }
    LaunchedEffect(store.branches) {
        if (branchId.isBlank()) branchId = store.branches.firstOrNull()?.id.orEmpty()
    }
    val labelError = if (attempted && label.trim().length !in 2..100) copy.claimLabelError else null
    val addressError = if (attempted && address.trim().length !in 8..500) copy.claimAddressError else null
    val branchError = if (attempted && store.liveApi && branchId.isBlank()) copy.claimBranchError else null
    PageLayout(copy.properties, onBack, footer = {
        if (open) {
            PrimaryAction(if (busy) copy.sending else copy.submitClaim, {
                attempted = true
                if (!store.liveApi) error = copy.liveRequired
                else if (CaseRules.validClaim(label, address, branchId)) scope.launch {
                    busy = true
                    error = null
                    try {
                        store.submitClaim(label, address, branchId, customer, note)
                        label = ""; address = ""; customer = ""; note = ""; attempted = false; open = false
                    } catch (cause: Exception) { error = cause.message ?: copy.submitClaimError }
                    finally { busy = false }
                }
            }, enabled = !busy && store.liveApi)
            SecondaryAction(copy.cancel, { open = false })
        } else PrimaryAction(copy.linkProperty, { open = true })
    }) {
        PageHeading(copy.properties, copy.propertiesSub)
        if (error != null) InfoNote(error!!, error = true)
        if (!store.liveApi) InfoNote(copy.liveRequired)
        if (store.properties.isEmpty()) InfoNote(copy.noPropertiesBody)
        store.properties.forEach { property ->
            WhiteCard {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Outlined.Home, null, Modifier.size(22.dp), tint = P.teal)
                    Spacer(Modifier.width(10.dp))
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(property.label.ifBlank { property.address }, style = MaterialTheme.typography.titleMedium)
                        Text(property.address, color = P.muted, style = MaterialTheme.typography.bodySmall)
                        Text(copy.notAssignedNumber(), color = P.muted, style = MaterialTheme.typography.bodySmall)
                    }
                    Text(copy.verified, color = P.teal, style = MaterialTheme.typography.labelSmall)
                }
            }
        }
        if (open) {
            WhiteCard {
                Text(copy.claimFormTitle, style = MaterialTheme.typography.titleMedium)
                Text(copy.claimFormSub, color = P.muted, style = MaterialTheme.typography.bodySmall)
            }
            Field(copy.claimLabel, label, { label = it }, copy.claimLabelHint, error = labelError)
            Field(copy.claimAddress, address, { address = it }, copy.claimAddressHint, error = addressError)
            if (store.branches.isNotEmpty()) {
                val selected = store.branches.firstOrNull { it.id == branchId } ?: store.branches.first()
                SelectField(copy.claimBranch, selected.name, store.branches.map { it.name }) { name ->
                    branchId = store.branches.first { it.name == name }.id
                }
            } else if (store.liveApi) InfoNote(copy.claimBranchError, error = branchError != null)
            Field(copy.claimCustomer, customer, { customer = it }, copy.claimCustomerHint)
            Field(copy.claimNote, note, { note = it }, lines = 3)
        }
        if (store.claims.isNotEmpty()) {
            Text(copy.yourClaims, style = MaterialTheme.typography.titleMedium)
            store.claims.forEach { claim ->
                WhiteCard {
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Text(claim.reference, Modifier.weight(1f), color = P.teal, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
                        Text(copy.claimStatus(claim.status), color = P.teal, style = MaterialTheme.typography.labelSmall)
                    }
                    Text(claim.label, style = MaterialTheme.typography.titleMedium)
                    Text(claim.address, color = P.muted, style = MaterialTheme.typography.bodySmall)
                    if (claim.branchName.isNotBlank()) Text(claim.branchName, color = P.muted, style = MaterialTheme.typography.bodySmall)
                    if (claim.decisionNote.isNotBlank()) Text(claim.decisionNote, color = P.muted, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
        DemoLabel(store.liveApi)
    }
}
