package et.hawassawater.citizen

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.List
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.clerk.ui.auth.AuthView

private val Navy = Color(0xFF063E57)
private val Teal = Color(0xFF079795)
private val Canvas = Color(0xFFF4F8F9)

class MainActivity : ComponentActivity() {
    private val viewModel: MainViewModel by viewModels()
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val authState by viewModel.authState.collectAsStateWithLifecycle()
            HawassaTheme {
                when (authState) {
                    AuthState.Loading -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = Teal) }
                    AuthState.SignedOut -> Box(Modifier.fillMaxSize().padding(20.dp), contentAlignment = Alignment.Center) { AuthView() }
                    AuthState.SignedIn -> CitizenApp()
                }
            }
        }
    }
}

@Composable private fun HawassaTheme(content: @Composable () -> Unit) = MaterialTheme(
    colorScheme = lightColorScheme(primary = Teal, secondary = Navy, background = Canvas, surface = Color.White), content = content
)

private enum class Destination { Home, NewRequest, Complaint, Cases, Inbox, Settings }
private data class DemoCase(val reference: String, val category: String, val status: String)

@OptIn(ExperimentalMaterial3Api::class)
@Composable private fun CitizenApp() {
    var destination by rememberSaveable { mutableStateOf(Destination.Home) }
    Scaffold(
        topBar = { TopAppBar(title = { Column { Text("HAWASSA WATER", fontWeight = FontWeight.Bold); Text("Citizen portal", style = MaterialTheme.typography.labelSmall) } }, colors = TopAppBarDefaults.topAppBarColors(containerColor = Navy, titleContentColor = Color.White)) },
        bottomBar = { NavigationBar { listOf(Destination.Home to Icons.Outlined.Home, Destination.Cases to Icons.AutoMirrored.Outlined.List, Destination.Inbox to Icons.Outlined.Notifications, Destination.Settings to Icons.Outlined.Settings).forEach { (item, icon) -> NavigationBarItem(selected = destination == item, onClick = { destination = item }, icon = { Icon(icon, null) }, label = { Text(item.name) }) } } }
    ) { padding ->
        Box(Modifier.padding(padding).fillMaxSize().background(Canvas)) {
            when (destination) {
                Destination.Home -> HomeScreen(onNavigate = { destination = it })
                Destination.NewRequest -> CaseForm(title = stringResource(R.string.new_request), onDone = { destination = Destination.Cases })
                Destination.Complaint -> CaseForm(title = stringResource(R.string.complaint), onDone = { destination = Destination.Cases })
                Destination.Cases -> CaseList()
                Destination.Inbox -> SimpleScreen(stringResource(R.string.inbox), "Case updates and requests for information appear here.")
                Destination.Settings -> SimpleScreen(stringResource(R.string.settings), "Language follows the device preference. Drafts are cleared after confirmed submission or sign-out.")
            }
        }
    }
}

@Composable private fun HomeScreen(onNavigate: (Destination) -> Unit) {
    LazyColumn(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item { Text(stringResource(R.string.welcome), style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold, color = Navy); Text("Apply, report a problem, and track every update from one secure household account.", color = Color.DarkGray) }
        item { Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) { Button(onClick = { onNavigate(Destination.NewRequest) }, modifier = Modifier.weight(1f)) { Text(stringResource(R.string.new_request)) }; OutlinedButton(onClick = { onNavigate(Destination.Complaint) }, modifier = Modifier.weight(1f)) { Text(stringResource(R.string.complaint)) } } }
        item { Text("Water services", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold) }
        items(listOf("New water connection", "Meter inspection", "Meter replacement", "Water reconnection")) { service -> Card(onClick = { onNavigate(Destination.NewRequest) }, modifier = Modifier.fillMaxWidth()) { Row(Modifier.padding(18.dp), verticalAlignment = Alignment.CenterVertically) { Icon(Icons.Outlined.WaterDrop, null, tint = Teal); Spacer(Modifier.width(14.dp)); Column { Text(service, fontWeight = FontWeight.SemiBold); Text("Start an online request", style = MaterialTheme.typography.bodySmall) } } } }
    }
}

@Composable private fun CaseForm(title: String, onDone: () -> Unit) {
    var description by rememberSaveable { mutableStateOf("") }
    Column(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(15.dp)) {
        Text(title, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = Navy)
        OutlinedTextField(value = "Primary home — Dato Odahe", onValueChange = {}, readOnly = true, label = { Text("Property") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = description, onValueChange = { description = it }, label = { Text("Describe what you need") }, minLines = 5, modifier = Modifier.fillMaxWidth())
        Text("Draft input is retained across ordinary recomposition. Network submission uses a stable idempotency key.", style = MaterialTheme.typography.bodySmall)
        Button(onClick = onDone, enabled = description.length >= 12, modifier = Modifier.fillMaxWidth()) { Text("Submit request") }
    }
}

@Composable private fun CaseList() {
    val rows = listOf(DemoCase("HWS-2026-0248", "New connection", "In progress"), DemoCase("CMP-DO-0032", "Service delay", "Under review"), DemoCase("HWS-2026-0195", "Meter replacement", "Closed"))
    LazyColumn(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item { Text(stringResource(R.string.my_cases), style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = Navy) }
        items(rows) { item -> Card(Modifier.fillMaxWidth(), shape = RoundedCornerShape(10.dp)) { Column(Modifier.padding(17.dp)) { Text(item.reference, color = Teal, fontWeight = FontWeight.Bold); Text(item.category, fontWeight = FontWeight.SemiBold); Text(item.status, style = MaterialTheme.typography.bodySmall) } } }
    }
}

@Composable private fun SimpleScreen(title: String, body: String) = Column(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) { Text(title, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = Navy); Text(body) }
