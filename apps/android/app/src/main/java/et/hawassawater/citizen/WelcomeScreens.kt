package et.hawassawater.citizen

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.clerk.api.ui.ClerkColors
import com.clerk.api.ui.ClerkTheme
import com.clerk.ui.auth.AuthMode
import com.clerk.ui.auth.AuthView
import kotlinx.coroutines.delay

internal val waterClerkTheme = ClerkTheme(colors = ClerkColors(primary = WaterBlue, primaryForeground = Color.White, background = WaterCanvas, input = Color.White, foreground = WaterInk, mutedForeground = WaterMuted, border = WaterBorder))

@Composable internal fun SplashScreen() {
    var takingLong by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { delay(15000); takingLong = true }
    Column(Modifier.fillMaxSize().background(WaterBlue).padding(28.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Spacer(Modifier.weight(1f))
        Icon(painterResource(R.drawable.water_mark), null, Modifier.size(86.dp), tint = Color.Unspecified)
        Spacer(Modifier.height(24.dp))
        Text("H A W A S S A", color = Color(0xFF73DCE0), style = MaterialTheme.typography.labelLarge)
        Spacer(Modifier.height(12.dp))
        Text("Water Service\nRequest Tracking System", color = Color.White, style = MaterialTheme.typography.headlineMedium, textAlign = TextAlign.Center)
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
    Column(Modifier.fillMaxSize().padding(28.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
        Icon(Icons.Outlined.WifiOff, null, Modifier.size(56.dp), tint = WaterTeal)
        Spacer(Modifier.height(24.dp))
        PageHeading("Couldn't connect", "Check your internet connection, then try again.")
        Spacer(Modifier.height(24.dp))
        PrimaryAction("Try Again", onRetry)
    }
}

@Composable internal fun WelcomeFlow() {
    var screen by rememberSaveable { mutableStateOf("welcome") }
    BackHandler(screen != "welcome") { screen = "welcome" }
    if (screen == "welcome") {
        Column(Modifier.fillMaxSize().background(WaterCanvas)) {
            Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(24.dp), verticalArrangement = Arrangement.spacedBy(22.dp)) {
                WaterBrand()
                Column(Modifier.fillMaxWidth().background(WaterPale, RoundedCornerShape(24.dp)).padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Outlined.WaterDrop, null, tint = WaterTeal, modifier = Modifier.size(30.dp))
                        Column { Text("New water connection", style = MaterialTheme.typography.titleMedium); Text("Request #HW-2026-0142", style = MaterialTheme.typography.bodySmall, color = WaterMuted) }
                    }
                    Row(Modifier.fillMaxWidth().background(Color.White, RoundedCornerShape(12.dp)).padding(12.dp), horizontalArrangement = Arrangement.spacedBy(9.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Outlined.CheckCircle, null, Modifier.size(18.dp), tint = WaterTeal)
                        Text("Submitted. Tracked. Resolved.", color = WaterTeal, style = MaterialTheme.typography.bodySmall)
                    }
                }
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Water services,\nwithout the wait.", style = MaterialTheme.typography.headlineLarge)
                    Text("Apply, report and stay informed —\nwherever you are in Hawassa.", color = WaterMuted, style = MaterialTheme.typography.bodyLarge)
                }
                Feature(Icons.Outlined.Add, "Apply for Services", "Request a connection and more.")
                Feature(Icons.AutoMirrored.Outlined.Chat, "Submit Complaints", "Tell us about water-service issues.")
                Feature(Icons.Outlined.Schedule, "Track Progress", "Follow every update in one place.")
            }
            Column(Modifier.padding(horizontal = 24.dp).padding(bottom = 16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Button({ screen = "signup" }, Modifier.fillMaxWidth().heightIn(min = 52.dp), shape = WaterShape) {
                    Spacer(Modifier.width(24.dp)); Text("Get Started", Modifier.weight(1f), textAlign = TextAlign.Center); Icon(Icons.AutoMirrored.Outlined.ArrowForward, null, Modifier.size(20.dp))
                }
                TextButton({ screen = "login" }) { Text("Already have an account? Login", fontSize = 12.sp) }
            }
        }
    } else {
        Column(Modifier.fillMaxSize().imePadding()) {
            BackBar("Hawassa Water") { screen = "welcome" }
            AuthView(modifier = Modifier.weight(1f), clerkTheme = waterClerkTheme, logo = { WaterBrand(Modifier.padding(vertical = 12.dp)) }, mode = if (screen == "signup") AuthMode.SignUp else AuthMode.SignIn, onDismiss = { screen = "welcome" })
        }
    }
}

@Composable private fun Feature(icon: ImageVector, title: String, body: String) {
    Row(horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(46.dp).background(Color.White, RoundedCornerShape(13.dp)), contentAlignment = Alignment.Center) { Icon(icon, null, tint = WaterTeal) }
        Column { Text(title, style = MaterialTheme.typography.titleMedium); Text(body, color = WaterMuted, style = MaterialTheme.typography.bodyMedium) }
    }
}
