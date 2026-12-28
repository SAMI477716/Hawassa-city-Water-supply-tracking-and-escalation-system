package et.hawassawater.citizen

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.automirrored.outlined.Chat
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.clerk.api.ui.ClerkColors
import com.clerk.api.ui.ClerkTheme
import com.clerk.ui.auth.AuthMode
import com.clerk.ui.auth.AuthView
import kotlinx.coroutines.delay

@Composable internal fun waterClerkTheme(): ClerkTheme {
    val p = P
    return ClerkTheme(colors = ClerkColors(primary = p.navy, primaryForeground = if (p.isDark) p.onNavy else Color.White, background = p.canvas, input = p.surface, foreground = p.ink, mutedForeground = p.muted, border = p.border))
}

@Composable internal fun SplashScreen() {
    var takingLong by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { delay(15000); takingLong = true }
    Column(Modifier.fillMaxSize().background(Color(0xFF0C3D42)).padding(28.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Spacer(Modifier.weight(1f))
        Icon(painterResource(R.drawable.water_mark), null, Modifier.size(86.dp), tint = Color.Unspecified)
        Spacer(Modifier.height(24.dp))
        Text("H A W A S S A", color = Color(0xFF73DCE0), style = MaterialTheme.typography.labelLarge)
        Spacer(Modifier.height(12.dp))
        Text("Hawassa Water", color = Color.White, style = MaterialTheme.typography.headlineMedium, textAlign = TextAlign.Center)
        Spacer(Modifier.height(8.dp))
        Text("Water Service Request Tracking", color = Color(0xFFB1D9E7), textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyLarge)
        Spacer(Modifier.height(14.dp))
        Text("Your water services.\nOne trusted connection.", color = Color(0xFFB1D9E7), textAlign = TextAlign.Center)
        Spacer(Modifier.height(24.dp))
        CircularProgressIndicator(Modifier.size(22.dp), color = Color.White, strokeWidth = 2.dp)
        if (takingLong) Text("Connecting to your account…\nPlease check your internet connection.", Modifier.padding(top = 18.dp), color = Color.White, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodySmall)
        Spacer(Modifier.weight(1f))
        Text("Hawassa City, Ethiopia", color = Color(0xFFB1D9E7), style = MaterialTheme.typography.bodySmall)
    }
}

@Composable internal fun InitializationError(onRetry: () -> Unit) {
    Column(Modifier.fillMaxSize().background(P.canvas).padding(28.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
        Icon(Icons.Outlined.WifiOff, null, Modifier.size(56.dp), tint = P.teal)
        Spacer(Modifier.height(24.dp))
        PageHeading("Couldn't connect", "Check your internet connection, then try again.")
        Spacer(Modifier.height(24.dp))
        PrimaryAction("Try Again", onRetry)
    }
}

@Composable internal fun WelcomeFlow() {
    var screen by rememberSaveable { mutableStateOf("welcome") }
    val p = P
    BackHandler(screen != "welcome") { screen = "welcome" }
    if (screen == "welcome") {
        Column(Modifier.fillMaxSize().background(p.canvas)) {
            Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) {
                Column(Modifier.fillMaxWidth().background(Color(0xFF0C3D42)).padding(24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    WaterBrand(lightOnNavy = true)
                    Text("Water services,\nwithout the wait.", color = Color.White, style = MaterialTheme.typography.headlineLarge)
                    Text("Apply, report and stay informed — wherever you are in Hawassa.", color = Color(0xFFB1D9E7), style = MaterialTheme.typography.bodyLarge)
                }
                Column(Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Feature(Icons.Outlined.Add, "Apply for Services", "Request a connection and more.")
                    Feature(Icons.AutoMirrored.Outlined.Chat, "Submit Complaints", "Tell us about water-service issues.")
                    Feature(Icons.Outlined.Schedule, "Track Progress", "Follow every update in one place.")
                }
            }
            Column(Modifier.padding(horizontal = 24.dp).padding(bottom = 16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Button({ screen = "signup" }, Modifier.fillMaxWidth().heightIn(min = 52.dp), shape = WaterShape, colors = ButtonDefaults.buttonColors(containerColor = p.navy, contentColor = if (p.isDark) p.onNavy else Color.White)) {
                    Spacer(Modifier.width(24.dp)); Text("Get Started", Modifier.weight(1f), textAlign = TextAlign.Center); Icon(Icons.AutoMirrored.Outlined.ArrowForward, null, Modifier.size(20.dp))
                }
                TextButton({ screen = "login" }) { Text("Already have an account? Login", fontSize = 12.sp, color = p.teal) }
            }
        }
    } else {
        Column(Modifier.fillMaxSize().background(p.canvas).imePadding()) {
            BackBar("Hawassa Water") { screen = "welcome" }
            AuthView(modifier = Modifier.weight(1f), clerkTheme = waterClerkTheme(), logo = { WaterBrand(Modifier.padding(vertical = 12.dp)) }, mode = if (screen == "signup") AuthMode.SignUp else AuthMode.SignIn, onDismiss = { screen = "welcome" })
        }
    }
}

@Composable private fun Feature(icon: ImageVector, title: String, body: String) {
    val p = P
    Surface(color = p.surface, shape = WaterShape, border = BorderStroke(1.dp, p.border.copy(alpha = .8f)), shadowElevation = if (p.isDark) 0.dp else 1.dp) {
        Row(Modifier.fillMaxWidth().padding(16.dp), horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(46.dp).background(p.pale, RoundedCornerShape(13.dp)), contentAlignment = Alignment.Center) { Icon(icon, null, tint = p.teal) }
            Column { Text(title, style = MaterialTheme.typography.titleMedium, color = p.ink); Text(body, color = p.muted, style = MaterialTheme.typography.bodyMedium) }
        }
    }
}
