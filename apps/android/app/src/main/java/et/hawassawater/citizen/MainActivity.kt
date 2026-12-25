package et.hawassawater.citizen

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Surface
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.clerk.api.Clerk
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    private val viewModel: MainViewModel by viewModels()
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val authState by viewModel.authState.collectAsStateWithLifecycle()
            HawassaTheme {
                Surface(Modifier.fillMaxSize(), color = WaterCanvas) {
                    Box(Modifier.fillMaxSize().safeDrawingPadding()) {
                        when (authState) {
                            AuthState.Loading -> SplashScreen()
                            is AuthState.Error -> InitializationError { Clerk.reinitialize() }
                            AuthState.SignedOut -> WelcomeFlow()
                            AuthState.SignedIn -> SignedInWorkspace()
                        }
                    }
                }
            }
        }
    }
}

@Composable private fun SignedInWorkspace() {
    val user by Clerk.userFlow.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val store = remember(user?.id) {
        CitizenStore(
            context.getSharedPreferences("water_live_${user?.id.orEmpty()}", 0),
            ContactProfile(
                name = listOfNotNull(user?.firstName, user?.lastName).joinToString(" ").ifBlank { "Citizen" },
                email = user?.primaryEmailAddress?.emailAddress.orEmpty(),
                phone = user?.primaryPhoneNumber?.phoneNumber.orEmpty(),
            ),
            liveApi = true,
        )
    }
    val scope = rememberCoroutineScope()
    LaunchedEffect(user?.id) { store.bootstrap() }
    when {
        store.loading && store.cases.isEmpty() && !store.needsOnboarding && store.error == null -> SplashScreen()
        store.needsOnboarding -> OnboardingScreen(store.profile.name, store.error) { name ->
            scope.launch { runCatching { store.completeOnboarding(name) } }
        }
        store.error != null && store.cases.isEmpty() && store.notices.isEmpty() -> Column(Modifier.fillMaxSize().padding(28.dp), verticalArrangement = Arrangement.Center) {
            PageHeading("Couldn't load your requests", store.error ?: "Check your connection and try again.")
            Spacer(Modifier.height(24.dp))
            PrimaryAction("Try Again", { scope.launch { store.bootstrap() } })
        }
        else -> key(user?.id) { CitizenApp(store) }
    }
}

@Composable private fun OnboardingScreen(suggestedName: String, error: String?, onSubmit: (String) -> Unit) {
    var name by rememberSaveable { mutableStateOf(suggestedName) }
    Column(Modifier.fillMaxSize().padding(24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        PageHeading("Finish your citizen account", "Your Hawassa Water household will be linked to this sign-in.")
        Field("Full Name *", name, { name = it }, "Enter your full name")
        if (error != null) InfoNote(error, error = true)
        PrimaryAction("Continue", { if (name.trim().length >= 2) onSubmit(name) }, enabled = name.trim().length >= 2)
    }
}
