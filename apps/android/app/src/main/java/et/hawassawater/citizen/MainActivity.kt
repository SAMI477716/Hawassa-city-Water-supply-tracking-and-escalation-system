package et.hawassawater.citizen

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Surface
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.clerk.api.Clerk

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
        CitizenStore(context.getSharedPreferences("water_demo_${user?.id.orEmpty()}", 0), ContactProfile(
            name = listOfNotNull(user?.firstName, user?.lastName).joinToString(" ").ifBlank { "Citizen" },
            email = user?.primaryEmailAddress?.emailAddress.orEmpty(),
            phone = user?.primaryPhoneNumber?.phoneNumber.orEmpty(),
        ))
    }
    key(user?.id) { CitizenApp(store) }
}
