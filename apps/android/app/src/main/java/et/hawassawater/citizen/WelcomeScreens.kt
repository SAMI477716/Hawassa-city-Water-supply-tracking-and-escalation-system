package et.hawassawater.citizen

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.material.icons.automirrored.outlined.Chat
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.clerk.api.ui.ClerkColors
import com.clerk.api.ui.ClerkTheme
import com.clerk.ui.auth.AuthMode
import com.clerk.ui.auth.AuthView
import kotlinx.coroutines.delay

@Composable
internal fun waterClerkTheme(): ClerkTheme {
    val p = P
    return ClerkTheme(
        colors = ClerkColors(
            primary = TelegramBlue,
            primaryForeground = Color.White,
            background = Color.White,
            input = Color.White,
            foreground = p.ink,
            mutedForeground = p.muted,
            border = p.border,
        ),
    )
}

@Composable
internal fun SplashScreen() {
    var takingLong by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) {
        delay(15000)
        takingLong = true
    }
    LoginBackdrop(Modifier.fillMaxSize()) {
        Column(
            Modifier
                .fillMaxSize()
                .padding(horizontal = 28.dp, vertical = 32.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Spacer(Modifier.weight(1f))
            Icon(painterResource(R.drawable.water_mark), null, Modifier.size(86.dp), tint = Color.Unspecified)
            Spacer(Modifier.height(24.dp))
            LoginHeroCopy(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth(), compact = true)
            Spacer(Modifier.height(24.dp))
            CircularProgressIndicator(Modifier.size(24.dp), color = Color.White, strokeWidth = 2.5.dp)
            if (takingLong) {
                Text(
                    "Connecting to your account.\nPlease check your internet connection.",
                    Modifier.padding(top = 18.dp),
                    color = LoginMuted,
                    textAlign = TextAlign.Center,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
            Spacer(Modifier.weight(1f))
            Text("Hawassa City, Ethiopia", color = LoginMuted, style = MaterialTheme.typography.bodyMedium)
        }
    }
}

@Composable
internal fun InitializationError(onRetry: () -> Unit) {
  LoginBackdrop(Modifier.fillMaxSize()) {
        Column(
            Modifier
                .fillMaxSize()
                .padding(28.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Surface(
                color = Color.White,
                shape = WaterShape,
                shadowElevation = 6.dp,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    Modifier.padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    Icon(Icons.Outlined.WifiOff, null, Modifier.size(56.dp), tint = TelegramBlue)
                    Text("Couldn't connect", style = MaterialTheme.typography.headlineMedium, color = P.ink, textAlign = TextAlign.Center)
                    Text(
                        "Check your internet connection, then try again.",
                        color = P.muted,
                        style = MaterialTheme.typography.bodyLarge,
                        textAlign = TextAlign.Center,
                    )
                    PrimaryAction("Try Again", onRetry)
                }
            }
        }
    }
}

@Composable
internal fun WelcomeFlow() {
    var screen by remember { mutableStateOf("welcome") }
    val p = P
    BackHandler(screen != "welcome") { screen = "welcome" }
    LoginBackdrop(Modifier.fillMaxSize()) {
        Column(
            Modifier
                .fillMaxSize()
                .imePadding()
                .statusBarsPadding()
                .navigationBarsPadding(),
        ) {
            if (screen != "welcome") {
                Row(
                    Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 8.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    IconButton(onClick = { screen = "welcome" }) {
                        Icon(Icons.AutoMirrored.Outlined.ArrowBack, "Back", tint = Color.White)
                    }
                    Text("Back to welcome", color = LoginInk, style = MaterialTheme.typography.bodyMedium)
                }
            }
            if (screen == "welcome") {
                Column(
                    Modifier
                        .weight(1f)
                        .verticalScroll(rememberScrollState())
                        .padding(horizontal = 20.dp)
                        .padding(top = 12.dp, bottom = 24.dp),
                    verticalArrangement = Arrangement.spacedBy(18.dp),
                ) {
                    LoginHeroCopy(compact = false)
                    Surface(
                        color = Color.White,
                        shape = WaterShape,
                        shadowElevation = 8.dp,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Feature(Icons.Outlined.Add, "Apply for services", "Request a connection and more.")
                            Feature(Icons.AutoMirrored.Outlined.Chat, "Submit complaints", "Tell us about water-service issues.")
                            Feature(Icons.Outlined.Schedule, "Track progress", "Follow every update in one place.")
                            Button(
                                onClick = { screen = "signup" },
                                modifier = Modifier.fillMaxWidth().heightIn(min = 56.dp),
                                shape = WaterShape,
                                colors = ButtonDefaults.buttonColors(containerColor = TelegramBlue, contentColor = Color.White),
                            ) {
                                Row(
                                    Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.Center,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text("Get started", style = MaterialTheme.typography.labelLarge, modifier = Modifier.weight(1f), textAlign = TextAlign.Center)
                                    Icon(Icons.AutoMirrored.Outlined.ArrowForward, null, Modifier.size(20.dp))
                                }
                            }
                            TextButton(onClick = { screen = "login" }, modifier = Modifier.fillMaxWidth()) {
                                Text(
                                    "Already have an account? Sign in",
                                    style = MaterialTheme.typography.bodyLarge,
                                    color = TelegramBlue,
                                )
                            }
                        }
                    }
                }
            } else {
                // Clerk AuthView must not sit inside verticalScroll (nested scrolling crash on device).
                Column(
                    Modifier
                        .weight(1f)
                        .padding(horizontal = 20.dp)
                        .padding(bottom = 16.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    LoginHeroCopy(compact = true)
                    Surface(
                        color = Color.White,
                        shape = WaterShape,
                        shadowElevation = 10.dp,
                        modifier = Modifier
                            .fillMaxWidth()
                            .weight(1f, fill = false),
                    ) {
                        Column(Modifier.padding(top = 8.dp, start = 4.dp, end = 4.dp, bottom = 12.dp)) {
                            Text(
                                if (screen == "signup") "Create your Hawassa Water account" else "Sign in to Hawassa Water",
                                Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                                style = MaterialTheme.typography.titleLarge,
                                color = p.ink,
                            )
                            Text(
                                "Citizen portal · track requests in one place",
                                Modifier.padding(horizontal = 16.dp).padding(bottom = 4.dp),
                                style = MaterialTheme.typography.bodyMedium,
                                color = p.muted,
                            )
                            AuthView(
                                modifier = Modifier.fillMaxWidth(),
                                clerkTheme = waterClerkTheme(),
                                logo = {},
                                mode = if (screen == "signup") AuthMode.SignUp else AuthMode.SignIn,
                                onDismiss = { screen = "welcome" },
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun Feature(icon: ImageVector, title: String, body: String) {
    val p = P
    Row(
        Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(46.dp)
                .background(Color(0xFFE7F6FD), RoundedCornerShape(13.dp)),
            contentAlignment = Alignment.Center,
        ) {
            Icon(icon, null, tint = TelegramBlue)
        }
        Column {
            Text(title, style = MaterialTheme.typography.titleMedium, color = p.ink)
            Text(body, color = p.muted, style = MaterialTheme.typography.bodyMedium)
        }
    }
}