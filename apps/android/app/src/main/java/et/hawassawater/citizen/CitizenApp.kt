package et.hawassawater.citizen

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Chat
import androidx.compose.material.icons.automirrored.outlined.ReceiptLong
import androidx.compose.material.icons.automirrored.outlined.ManageSearch
import androidx.compose.material.icons.automirrored.outlined.HelpOutline
import androidx.compose.material.icons.automirrored.outlined.Logout
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.clerk.api.Clerk
import com.clerk.api.network.serialization.ClerkResult
import com.clerk.ui.userprofile.UserProfileView
import kotlinx.coroutines.launch

private enum class Screen { Home, ChooseService, ServiceForm, ComplaintForm, Submitted, Cases, Detail, Notifications, Profile, EditProfile, Account, FollowUp, Information, MessageSent, Properties, Settings }
internal fun categoryIcon(key: String): ImageVector = when (key) {
    "New Water Connection" -> Icons.Outlined.WaterDrop
    "Water-Meter Inspection" -> Icons.Outlined.Speed
    "Water-Meter Replacement" -> Icons.Outlined.SwapHoriz
    "Water Reconnection" -> Icons.Outlined.RestartAlt
    "New Sewerage Connection" -> Icons.Outlined.Waves
    "Sewerage Blockage / Overflow" -> Icons.Outlined.WarningAmber
    "Sewerage Line Inspection" -> Icons.Outlined.Search
    "Service Delay" -> Icons.Outlined.Schedule
    "Unusual Meter Reading" -> Icons.Outlined.Speed
    "Payment Discrepancy" -> Icons.Outlined.Receipt
    else -> Icons.Outlined.WaterDrop
}

@Composable fun CitizenApp(store: CitizenStore) {
    var screen by rememberSaveable { mutableStateOf(Screen.Home) }
    var selectedService by rememberSaveable { mutableStateOf(serviceNames.first()) }
    var selectedReference by rememberSaveable { mutableStateOf("HW-2026-0142") }
    var detailOrigin by rememberSaveable { mutableStateOf(Screen.Cases) }
    var propertiesOrigin by rememberSaveable { mutableStateOf(Screen.Profile) }
    var messageKind by rememberSaveable { mutableStateOf("follow_up") }
    var draftVersion by rememberSaveable { mutableIntStateOf(0) }
    val stateHolder = rememberSaveableStateHolder()
    val snackbar = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()
    val copy = copyFor(store.locale)
    val row = store.cases.firstOrNull { it.reference == selectedReference }
    val navScreen = when (screen) { Screen.Detail -> detailOrigin; else -> screen }
    val showNav = screen in listOf(Screen.Home, Screen.Cases, Screen.Detail, Screen.Notifications, Screen.Profile)
    val back: () -> Unit = {
        screen = when (screen) {
            Screen.ServiceForm -> Screen.ChooseService
            Screen.Detail -> detailOrigin
            Screen.FollowUp, Screen.Information -> Screen.Detail
            Screen.EditProfile, Screen.Account, Screen.Properties, Screen.Settings -> if (screen == Screen.Properties) propertiesOrigin else Screen.Profile
            Screen.MessageSent, Screen.Submitted -> Screen.Cases
            else -> Screen.Home
        }
    }
    val openCase: (WaterCase, Screen) -> Unit = { value, origin -> selectedReference = value.reference; detailOrigin = origin; screen = Screen.Detail }
    val openProperties: (Screen) -> Unit = { origin -> propertiesOrigin = origin; screen = Screen.Properties }
    BackHandler(screen != Screen.Home, onBack = back)
    CompositionLocalProvider(LocalCopy provides copy) {
    val p = P
    Scaffold(
        containerColor = p.canvas,
        contentWindowInsets = WindowInsets(0, 0, 0, 0),
        snackbarHost = { SnackbarHost(snackbar) },
        bottomBar = {
            if (showNav) Column {
                HorizontalDivider(color = p.border, thickness = 0.6.dp)
                NavigationBar(containerColor = p.surface, tonalElevation = 0.dp, windowInsets = WindowInsets(0, 0, 0, 0)) {
                    val tabs = listOf(Triple(Screen.Home, copy.navHome, Icons.Outlined.Home), Triple(Screen.Cases, copy.navRequests, Icons.AutoMirrored.Outlined.ReceiptLong), Triple(Screen.Notifications, copy.navInbox, Icons.Outlined.NotificationsNone), Triple(Screen.Profile, copy.navProfile, Icons.Outlined.PersonOutline))
                    tabs.forEach { (target, label, icon) ->
                        NavigationBarItem(selected = navScreen == target, onClick = { screen = target }, icon = { Icon(icon, label, Modifier.size(24.dp)) }, label = { Text(label, style = MaterialTheme.typography.labelMedium, maxLines = 1) }, colors = NavigationBarItemDefaults.colors(selectedIconColor = p.navy, selectedTextColor = p.navy, unselectedIconColor = p.muted, unselectedTextColor = p.muted, indicatorColor = p.pale))
                    }
                }
            }
        },
    ) { padding ->
        Box(Modifier.fillMaxSize().padding(padding)) {
            stateHolder.SaveableStateProvider(
                "${screen.name}-${when (screen) {
                    Screen.ServiceForm -> "$selectedService-$draftVersion"
                    Screen.ComplaintForm -> "complaint-$draftVersion"
                    else -> "0"
                }}",
            ) {
                when (screen) {
                    Screen.Home -> HomeScreen(store, onService = { selectedService = it; screen = Screen.ChooseService }, onNew = { screen = Screen.ChooseService }, onComplaint = { screen = Screen.ComplaintForm }, onTrack = { screen = Screen.Cases }, onNotifications = { screen = Screen.Notifications }, onProperties = { openProperties(Screen.Home) }, onCase = { openCase(it, Screen.Home) })
                    Screen.ChooseService -> ChooseServiceScreen(store.serviceKeys(), selectedService, { selectedService = it }, back) { screen = Screen.ServiceForm }
                    Screen.ServiceForm, Screen.ComplaintForm -> CaseFormScreen(store, if (screen == Screen.ComplaintForm) CaseKind.Complaint else CaseKind.Service, selectedService, back, onProperties = { openProperties(screen) }) {
                        selectedReference = it.reference; draftVersion++; screen = Screen.Submitted
                    }
                    Screen.Submitted -> if (row != null) ConfirmationScreen(
                        if (row.kind == CaseKind.Complaint) copy.complaintReceived else copy.requestSubmitted,
                        if (row.kind == CaseKind.Complaint) copy.complaintThanksBody else copy.requestSavedBody,
                        row,
                        if (row.kind == CaseKind.Complaint) copy.trackComplaintBtn else copy.trackRequestBtn,
                        { detailOrigin = Screen.Cases; screen = Screen.Detail },
                        copy.backToHome,
                        { screen = Screen.Home },
                        live = store.liveApi,
                    )
                    Screen.Cases -> RequestsScreen(store.cases, onCase = { openCase(it, Screen.Cases) }, onNew = { screen = Screen.ChooseService }, onComplaint = { screen = Screen.ComplaintForm })
                    Screen.Detail -> if (row != null) {
                        LaunchedEffect(row.reference, store.liveApi) { if (store.liveApi) runCatching { store.loadDetail(row.reference) } }
                        CaseDetailScreen(store.cases.firstOrNull { it.reference == row.reference } ?: row, back, onFollowUp = { screen = Screen.FollowUp }, onInformation = { screen = Screen.Information }, onNotifications = { screen = Screen.Notifications }, onRequests = { screen = Screen.Cases }, live = store.liveApi)
                    }
                    Screen.Notifications -> NotificationsScreen(
                        store,
                        onOpen = { notice ->
                            scope.launch { if (store.liveApi) store.markReadLive(notice.id) else store.markRead(notice.id) }
                            store.cases.firstOrNull { it.reference == notice.reference }?.let { openCase(it, Screen.Notifications) }
                        },
                        onMarkRead = { notice ->
                            scope.launch { if (store.liveApi) store.markReadLive(notice.id) else store.markRead(notice.id) }
                        },
                        onMarkAll = {
                            scope.launch { if (store.liveApi) store.markAllReadLive() else store.markAllRead() }
                        },
                    )
                    Screen.Profile -> ProfileScreen(store, onEdit = { screen = Screen.EditProfile }, onAccount = { screen = Screen.Account }, onProperties = { openProperties(Screen.Profile) }, onSettings = { screen = Screen.Settings })
                    Screen.Settings -> SettingsScreen(back)
                    Screen.Properties -> PropertiesScreen(store, back)
                    Screen.EditProfile -> EditProfileScreen(store.profile, back) { store.updateProfile(it); screen = Screen.Profile; scope.launch { snackbar.showSnackbar(copy.demoSavedSnackbar) } }
                    Screen.Account -> Column(Modifier.fillMaxSize()) {
                        BackBar(copy.accountTitle, back)
                        HawassaClerkAuth {
                            UserProfileView(clerkTheme = waterClerkTheme(), onDismiss = back)
                        }
                    }
                    Screen.FollowUp -> if (row != null) FollowUpScreen(row, back, live = store.liveApi) { reason, message, escalate ->
                        scope.launch {
                            try {
                                if (store.liveApi) store.followUpLive(row.reference, reason, message, escalate)
                                else store.followUp(row.reference, "$reason\n\n$message", escalate)
                                messageKind = if (escalate) "escalation" else "follow_up"
                                screen = Screen.MessageSent
                            } catch (cause: Exception) {
                                snackbar.showSnackbar(cause.message ?: copy.followUpError)
                            }
                        }
                    }
                    Screen.Information -> if (row != null) InformationScreen(row, back, live = store.liveApi) { message, attachment ->
                        scope.launch {
                            try {
                                if (store.liveApi) store.provideInformationLive(row.reference, message)
                                else store.provideInformation(row.reference, message, attachment)
                                messageKind = "information"
                                screen = Screen.MessageSent
                            } catch (cause: Exception) {
                                snackbar.showSnackbar(cause.message ?: copy.informationError)
                            }
                        }
                    }
                    Screen.MessageSent -> ConfirmationScreen(
                        when (messageKind) { "escalation" -> copy.escalationRequested; "information" -> copy.informationSent; else -> copy.followUpSent },
                        copy.messageAdded(selectedReference),
                        null,
                        copy.viewNotifications,
                        { screen = Screen.Notifications },
                        copy.backToRequests,
                        { screen = Screen.Cases },
                        live = store.liveApi,
                    )
                }
            }
        }
    }
    }
}

@Composable private fun HomeScreen(store: CitizenStore, onService: (String) -> Unit, onNew: () -> Unit, onComplaint: () -> Unit, onTrack: () -> Unit, onNotifications: () -> Unit, onProperties: () -> Unit, onCase: (WaterCase) -> Unit) {
    val copy = LocalCopy.current
    val p = P
    val services = store.serviceKeys()
    LazyColumn(Modifier.fillMaxSize().background(p.canvas), contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item {
            Column(Modifier.fillMaxWidth().background(Color(0xFF0C3D42)).padding(horizontal = 20.dp, vertical = 22.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    WaterBrand(Modifier.weight(1f), lightOnNavy = true)
                    FilledIconButton(onNotifications, colors = IconButtonDefaults.filledIconButtonColors(containerColor = Color.White.copy(alpha = 0.16f), contentColor = Color.White)) {
                        BadgedBox(badge = { if (store.notices.any { !it.read }) Badge(containerColor = Color(0xFF5ECAC6), contentColor = Color(0xFF042C3C)) }) { Icon(Icons.Outlined.NotificationsNone, copy.openNotifications) }
                    }
                }
                Text(copy.hello(store.profile.name.substringBefore(' ')), color = Color.White, style = MaterialTheme.typography.headlineMedium)
                Text(copy.homeSubtitle, color = Color(0xFF8CD9E3), style = MaterialTheme.typography.bodyMedium)
            }
        }
        item {
            Row(Modifier.padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                HomeAction(copy.homeNewService, Icons.Outlined.Add, true, onNew, Modifier.weight(1f))
                HomeAction(copy.homeComplaint, Icons.AutoMirrored.Outlined.Chat, false, onComplaint, Modifier.weight(1f))
                HomeAction(copy.homeTrack, Icons.AutoMirrored.Outlined.ManageSearch, false, onTrack, Modifier.weight(1f))
            }
        }
        if (store.liveApi && store.properties.isEmpty()) item {
            Column(Modifier.padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                InfoNote(copy.homeNoProperty)
                TextButton(onProperties) { Text(copy.properties, style = MaterialTheme.typography.bodySmall) }
            }
        }
        item {
            Column(Modifier.padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text(copy.ourServices, style = MaterialTheme.typography.titleMedium, color = p.ink)
                services.chunked(2).forEach { names ->
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        names.forEach { service ->
                            Surface(onClick = { onService(service) }, modifier = Modifier.weight(1f), color = p.surface, shape = WaterShape, border = BorderStroke(1.dp, p.border.copy(alpha = .7f)), shadowElevation = if (p.isDark) 0.dp else 1.dp) {
                                Row(Modifier.heightIn(min = 80.dp).padding(14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Box(Modifier.size(36.dp).background(p.pale, RoundedCornerShape(10.dp)), contentAlignment = Alignment.Center) {
                                        Icon(categoryIcon(service), null, Modifier.size(20.dp), tint = p.teal)
                                    }
                                    Text(copy.category(service), style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold, color = p.ink)
                                }
                            }
                        }
                        if (names.size == 1) Spacer(Modifier.weight(1f))
                    }
                }
            }
        }
        item { Row(Modifier.padding(horizontal = 20.dp).fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) { Text(copy.recent, Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, color = p.ink); TextButton(onTrack) { Text(copy.viewAll, style = MaterialTheme.typography.bodySmall) } } }
        items(store.cases.take(1), key = { it.reference }) { CaseCard(it, Modifier.padding(horizontal = 20.dp)) { onCase(it) } }
        item { Column(Modifier.padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) { InfoNote(copy.needHelp, icon = Icons.AutoMirrored.Outlined.HelpOutline); DemoLabel(store.liveApi) } }
    }
}

@Composable private fun HomeAction(label: String, icon: ImageVector, primary: Boolean, onClick: () -> Unit, modifier: Modifier) {
    val p = P
    Surface(onClick = onClick, modifier = modifier, color = if (primary) p.navy else p.surface, contentColor = if (primary) if (p.isDark) p.onNavy else Color.White else p.navy, shape = RoundedCornerShape(18.dp), border = if (primary) null else BorderStroke(1.dp, p.border), shadowElevation = if (p.isDark || primary) 0.dp else 2.dp) {
        Column(Modifier.heightIn(min = 100.dp).padding(12.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterVertically)) {
            Icon(icon, null, Modifier.size(25.dp)); Text(label, style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.Center)
        }
    }
}

@Composable internal fun DemoLabel(live: Boolean = false) {
    val copy = LocalCopy.current
    Text(if (live) copy.connected else copy.demoWorkspace, style = MaterialTheme.typography.bodySmall, color = P.muted, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
}

@Composable internal fun CaseCard(row: WaterCase, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val copy = LocalCopy.current
    val p = P
    Surface(onClick, modifier.fillMaxWidth(), color = p.surface, shape = WaterShape, border = BorderStroke(1.dp, p.border.copy(alpha = .7f)), shadowElevation = if (p.isDark) 0.dp else 1.dp) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
            Row { Text(copy.category(row.category), Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, color = p.ink); Icon(Icons.Outlined.ChevronRight, null, Modifier.size(20.dp), tint = p.muted) }
            Text(row.reference, color = p.teal, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) { Text(row.date, Modifier.weight(1f), color = p.muted, style = MaterialTheme.typography.bodySmall); StatusBadge(row.status) }
        }
    }
}

@Composable private fun RequestsScreen(cases: List<WaterCase>, onCase: (WaterCase) -> Unit, onNew: () -> Unit, onComplaint: () -> Unit) {
    val copy = LocalCopy.current
    val p = P
    var query by rememberSaveable { mutableStateOf("") }
    var filter by rememberSaveable { mutableStateOf("All") }
    val matches = CaseRules.filter(cases, query, when (filter) { "Services" -> CaseKind.Service; "Complaints" -> CaseKind.Complaint; else -> null }, copy::category)
    Column(Modifier.fillMaxSize().background(p.canvas)) {
        Column(Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            PageHeading(copy.requestsTitle, copy.requestsSub)
            OutlinedTextField(query, { query = it }, Modifier.fillMaxWidth(), placeholder = { Text(copy.searchPlaceholder, style = MaterialTheme.typography.bodyMedium) }, leadingIcon = { Icon(Icons.Outlined.Search, null, Modifier.size(21.dp)) }, singleLine = true, shape = WaterShape, textStyle = MaterialTheme.typography.bodyMedium, colors = OutlinedTextFieldDefaults.colors(unfocusedContainerColor = p.surface, focusedContainerColor = p.surface, unfocusedBorderColor = p.border, focusedBorderColor = p.teal, focusedTextColor = p.ink, unfocusedTextColor = p.ink))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("All" to copy.filterAll, "Services" to copy.filterServices, "Complaints" to copy.filterComplaints).forEach { (key, name) ->
                    FilterChip(selected = filter == key, onClick = { filter = key }, label = { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { Text(name, style = MaterialTheme.typography.bodySmall) } }, modifier = Modifier.weight(1f), shape = CircleShape, border = FilterChipDefaults.filterChipBorder(enabled = true, selected = filter == key, borderColor = p.border, selectedBorderColor = Color.Transparent), colors = FilterChipDefaults.filterChipColors(containerColor = p.surface, selectedContainerColor = p.navy, selectedLabelColor = if (p.isDark) p.onNavy else Color.White, labelColor = p.ink))
                }
            }
        }
        if (matches.isEmpty()) Column(Modifier.weight(1f).padding(24.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
            RoundIcon(Icons.AutoMirrored.Outlined.ReceiptLong)
            Spacer(Modifier.height(22.dp))
            Text(if (cases.isEmpty()) copy.emptyTitle else copy.emptyMatchTitle, style = MaterialTheme.typography.titleLarge)
            Spacer(Modifier.height(12.dp))
            Text(if (cases.isEmpty()) copy.emptyBody else copy.emptyMatchBody, textAlign = TextAlign.Center, color = p.muted, style = MaterialTheme.typography.bodyMedium)
            Spacer(Modifier.height(26.dp))
            if (cases.isEmpty()) { PrimaryAction(copy.newServiceRequest, onNew); Spacer(Modifier.height(10.dp)); SecondaryAction(copy.submitComplaint, onComplaint) } else TextButton({ query = ""; filter = "All" }) { Text(copy.clearFilters) }
        } else LazyColumn(Modifier.weight(1f), contentPadding = PaddingValues(start = 24.dp, end = 24.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) { items(matches, key = { it.reference }) { row -> CaseCard(row) { onCase(row) } } }
    }
}

@Composable private fun CaseDetailScreen(row: WaterCase, onBack: () -> Unit, onFollowUp: () -> Unit, onInformation: () -> Unit, onNotifications: () -> Unit, onRequests: () -> Unit, live: Boolean = false) {
    val copy = LocalCopy.current
    val latest = if (row.apiStatus.isNotBlank()) copy.apiUpdate(row.apiStatus) else row.update
    PageLayout(if (row.kind == CaseKind.Complaint) copy.trackComplaint else copy.trackRequest, onBack) {
        WhiteCard {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) { Text(row.reference, Modifier.weight(1f), color = P.teal, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold); StatusBadge(row.status) }
            Text(copy.category(row.category), style = MaterialTheme.typography.titleLarge)
            Text(copy.submittedOn(row.date), color = P.muted, style = MaterialTheme.typography.bodySmall)
        }
        Text(copy.progress, style = MaterialTheme.typography.titleMedium)
        Column {
            TimelineStep(copy.stepSubmitted, "${row.date} · ${if (row.kind == CaseKind.Complaint) copy.complaintReceivedDetail else copy.requestReceivedDetail}", true, true)
            TimelineStep(if (row.status == CaseStatus.Completed) copy.stepInProgress else copy.stepInReview, if (row.status == CaseStatus.Completed) copy.stepInProgressDetail else copy.stepReviewDetail, true, true)
            TimelineStep(if (row.status == CaseStatus.Completed) copy.stepCompleted else if (row.status == CaseStatus.NeedsInformation) copy.stepInfoNeeded else if (row.kind == CaseKind.Complaint) copy.stepResolution else copy.stepDelivery, when (row.status) { CaseStatus.Completed -> copy.stepCompletedDetail; CaseStatus.NeedsInformation -> copy.stepInfoDetail; else -> copy.stepNextDetail }, row.status == CaseStatus.Completed, false)
        }
        WhiteCard { Text(copy.latestUpdate, style = MaterialTheme.typography.titleMedium); Text(latest, style = MaterialTheme.typography.bodyMedium, color = P.muted) }
        if (row.description.isNotBlank()) WhiteCard { Text(copy.yourDescription, style = MaterialTheme.typography.titleMedium); Text(row.description, style = MaterialTheme.typography.bodyMedium, color = P.muted); if (row.attachment.isNotBlank()) Text(copy.attachmentLine(row.attachment), style = MaterialTheme.typography.bodySmall, color = P.teal) }
        if (row.kind == CaseKind.Complaint) Text(if (row.linkedReference.isBlank()) copy.noLinked else copy.linkedRequest(row.linkedReference), color = P.muted, style = MaterialTheme.typography.bodySmall)
        when {
            row.status == CaseStatus.NeedsInformation -> { InfoNote(latest.ifBlank { copy.needMoreDefault }); PrimaryAction(copy.provideInformation, onInformation) }
            row.status == CaseStatus.Completed -> PrimaryAction(copy.backToRequests, onRequests)
            CaseRules.canFollowUp(row) -> { InfoNote(if (live) copy.followUpLiveHint else copy.followUpDemoHint); PrimaryAction(copy.followUpEscalate, onFollowUp) }
            else -> PrimaryAction(copy.viewNotifications, onNotifications)
        }
        DemoLabel(live)
    }
}

@Composable private fun TimelineStep(title: String, detail: String, complete: Boolean, line: Boolean) {
    val p = P
    Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(if (complete) Icons.Outlined.CheckCircle else Icons.Outlined.Schedule, null, Modifier.size(22.dp), tint = if (complete) p.teal else p.muted)
            if (line) Box(Modifier.width(1.dp).height(44.dp).background(p.border))
        }
        Column(Modifier.padding(bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(title, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold, color = if (complete) p.ink else p.muted)
            Text(detail, style = MaterialTheme.typography.bodySmall, color = p.muted)
        }
    }
}

@Composable private fun NotificationsScreen(store: CitizenStore, onOpen: (WaterNotice) -> Unit, onMarkRead: (WaterNotice) -> Unit, onMarkAll: () -> Unit) {
    val copy = LocalCopy.current
    val p = P
    val unread = store.notices.count { !it.read }
    LazyColumn(Modifier.fillMaxSize().background(p.canvas), contentPadding = PaddingValues(24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item {
            PageHeading(copy.notificationsTitle, copy.unreadLine(unread))
            if (unread > 0) TextButton(onMarkAll, Modifier.padding(top = 4.dp), colors = ButtonDefaults.textButtonColors(contentColor = p.teal)) { Text(copy.markAllRead) }
        }
        items(store.notices, key = { it.id }) { notice ->
            Surface(onClick = { onOpen(notice) }, color = if (notice.read) p.surface else p.unread, shape = WaterShape, border = BorderStroke(1.dp, p.border.copy(alpha = .6f))) {
                Row(Modifier.fillMaxWidth().padding(16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Box(Modifier.size(34.dp).background(p.pale, RoundedCornerShape(10.dp)), contentAlignment = Alignment.Center) { Icon(if (notice.title.contains("information", true)) Icons.Outlined.Description else Icons.Outlined.CheckCircle, null, Modifier.size(20.dp), tint = p.teal) }
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                        Text(notice.title, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold, color = p.ink)
                        Text(notice.body, color = p.muted, style = MaterialTheme.typography.bodyMedium)
                        Text("${notice.reference} · ${notice.date}", color = p.teal, style = MaterialTheme.typography.labelSmall)
                        if (!notice.read) TextButton({ onMarkRead(notice) }, contentPadding = PaddingValues(0.dp), colors = ButtonDefaults.textButtonColors(contentColor = p.teal)) { Text(copy.markAsRead, style = MaterialTheme.typography.labelSmall) }
                    }
                }
            }
        }
    }
}

@Composable private fun SettingsScreen(onBack: () -> Unit) {
    val copy = LocalCopy.current
    val theme = LocalThemeState.current
    val p = P
    PageLayout(copy.settings, onBack) {
        PageHeading(copy.settings, copy.appearance)
        WhiteCard {
            listOf(
                Triple(ThemeChoice.Light, copy.themeLight, Icons.Outlined.LightMode),
                Triple(ThemeChoice.Dark, copy.themeDark, Icons.Outlined.DarkMode),
                Triple(ThemeChoice.System, copy.themeSystem, Icons.Outlined.BrightnessAuto),
            ).forEach { (value, label, icon) ->
                val selected = theme.choice == value
                Row(
                    Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(if (selected) p.pale else Color.Transparent).clickable { theme.applyChoice(value) }.padding(horizontal = 8.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Icon(icon, null, tint = if (selected) p.teal else p.muted)
                    Text(label, Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium, color = p.ink)
                    RadioButton(selected = selected, onClick = { theme.applyChoice(value) }, colors = RadioButtonDefaults.colors(selectedColor = p.teal, unselectedColor = p.muted))
                }
            }
        }
    }
}

@Composable private fun ProfileScreen(store: CitizenStore, onEdit: () -> Unit, onAccount: () -> Unit, onProperties: () -> Unit, onSettings: () -> Unit) {
    val copy = LocalCopy.current
    val profile = store.profile
    var confirmSignOut by remember { mutableStateOf(false) }
    var signingOut by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val p = P
    Column(Modifier.fillMaxSize().background(p.canvas).verticalScroll(rememberScrollState()).padding(24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        PageHeading(copy.profileTitle)
        Column(Modifier.fillMaxWidth().background(Color(0xFF0C3D42), RoundedCornerShape(20.dp)).padding(22.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(copy.citizenAccount, color = Color(0xFF8CD9E3), style = MaterialTheme.typography.labelSmall)
            Text(profile.name, color = Color.White, style = MaterialTheme.typography.headlineMedium)
            Text(copy.hawassaCity, color = Color(0xFFB1D9E7), style = MaterialTheme.typography.bodyMedium)
        }
        WhiteCard {
            ProfileField(copy.email, profile.email.ifBlank { copy.manageInAccount })
            ProfileField(copy.phoneNumber, profile.phone.ifBlank { copy.addPhone })
            ProfileField(copy.serviceLocation, profile.location.ifBlank { copy.addLocation })
        }
        WhiteCard {
            Text(copy.language, style = MaterialTheme.typography.bodySmall, color = p.muted)
            listOf("en" to "English", "am" to "አማርኛ", "sid" to "Sidama").forEach { (code, name) ->
                Row(Modifier.fillMaxWidth().clickable {
                    store.chooseLocale(code)
                    if (store.liveApi) scope.launch { store.persistLocale() }
                }.padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    RadioButton(selected = store.locale == code, onClick = {
                        store.chooseLocale(code)
                        if (store.liveApi) scope.launch { store.persistLocale() }
                    }, colors = RadioButtonDefaults.colors(selectedColor = p.teal, unselectedColor = p.muted))
                    Text(name, style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
        ProfileAction(copy.settings, Icons.Outlined.Settings, onSettings)
        ProfileAction(copy.properties, Icons.Outlined.Home, onProperties)
        ProfileAction(copy.editProfile, Icons.Outlined.Edit, onEdit)
        ProfileAction(copy.accountSecurity, Icons.Outlined.Lock, onAccount)
        ProfileAction(if (signingOut) copy.signingOut else copy.logout, Icons.AutoMirrored.Outlined.Logout, { if (!signingOut) confirmSignOut = true }, danger = true)
        if (error != null) InfoNote(error!!, error = true)
        Text(copy.privacyNote, Modifier.fillMaxWidth(), textAlign = TextAlign.Center, style = MaterialTheme.typography.bodySmall, color = p.muted)
        DemoLabel(store.liveApi)
    }
    if (confirmSignOut) AlertDialog(onDismissRequest = { confirmSignOut = false }, title = { Text(copy.logoutConfirmTitle) }, text = { Text(copy.logoutConfirmBody) }, confirmButton = { TextButton({
        confirmSignOut = false; signingOut = true
        scope.launch {
            try { if (Clerk.auth.signOut() is ClerkResult.Failure) error = "Couldn't sign out. Check your connection and try again." }
            catch (_: Exception) { error = "Couldn't sign out. Please try again." }
            finally { signingOut = false }
        }
    }) { Text(copy.logout) } }, dismissButton = { TextButton({ confirmSignOut = false }) { Text(copy.cancel) } })
}

@Composable private fun ProfileField(label: String, value: String) { Column(Modifier.padding(vertical = 6.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) { Text(label, color = P.muted, style = MaterialTheme.typography.bodyMedium); Text(value, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.SemiBold, color = P.ink) } }
@Composable private fun ProfileAction(label: String, icon: ImageVector, onClick: () -> Unit, danger: Boolean = false) {
    val p = P
    Surface(onClick, color = p.surface, shape = WaterShape, border = BorderStroke(1.dp, p.border.copy(alpha = .7f))) {
        Row(Modifier.fillMaxWidth().padding(16.dp), horizontalArrangement = Arrangement.spacedBy(13.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, null, Modifier.size(20.dp), tint = if (danger) p.danger else p.navy)
            Text(label, Modifier.weight(1f), color = if (danger) p.danger else p.ink, style = MaterialTheme.typography.bodyMedium)
            Icon(Icons.Outlined.ChevronRight, null, Modifier.size(19.dp), tint = p.muted)
        }
    }
}

@Composable internal fun RoundIcon(icon: ImageVector) { Box(Modifier.size(82.dp).background(P.pale, CircleShape), contentAlignment = Alignment.Center) { Icon(icon, null, Modifier.size(36.dp), tint = P.teal) } }

@Composable private fun ConfirmationScreen(title: String, body: String, row: WaterCase?, primary: String, onPrimary: () -> Unit, secondary: String, onSecondary: () -> Unit, live: Boolean = false) {
    val copy = LocalCopy.current
    val p = P
    Column(Modifier.fillMaxSize().background(p.canvas).padding(24.dp)) {
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(top = 60.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(24.dp)) {
            RoundIcon(Icons.Outlined.CheckCircle)
            Text(title, style = MaterialTheme.typography.headlineMedium, textAlign = TextAlign.Center, color = p.ink)
            Text(body, color = p.muted, style = MaterialTheme.typography.bodyMedium, textAlign = TextAlign.Center)
            if (row != null) WhiteCard {
                Text(copy.yourReference, Modifier.fillMaxWidth(), color = p.muted, textAlign = TextAlign.Center, style = MaterialTheme.typography.labelSmall)
                Text(row.reference, Modifier.fillMaxWidth(), textAlign = TextAlign.Center, color = p.teal, style = MaterialTheme.typography.titleLarge)
                Text("${copy.category(row.category)} · ${row.date}", Modifier.fillMaxWidth(), textAlign = TextAlign.Center, color = p.muted, style = MaterialTheme.typography.bodySmall)
            }
            InfoNote(if (live) copy.confirmLive else copy.confirmDemo)
        }
        PrimaryAction(primary, onPrimary)
        Spacer(Modifier.height(10.dp))
        SecondaryAction(secondary, onSecondary)
    }
}
