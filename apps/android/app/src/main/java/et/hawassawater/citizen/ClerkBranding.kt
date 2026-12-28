package et.hawassawater.citizen

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.clerk.api.ui.ClerkColors
import com.clerk.api.ui.ClerkDesign
import com.clerk.api.ui.ClerkTheme

private val ClerkInk = Color(0xFF24343C)
private val ClerkMuted = Color(0xFF5C6B73)
private val ClerkBorder = Color(0xFFC9D2D8)
private val ClerkMutedSurface = Color(0xFFF4F5F7)

/** Light Clerk palette for white auth cards (also when the device is in dark mode). */
fun hawassaClerkLightColors(): ClerkColors = ClerkColors(
    primary = BrandPrimary,
    primaryForeground = Color.White,
    background = Color.White,
    foreground = ClerkInk,
    mutedForeground = ClerkMuted,
    input = Color.White,
    inputForeground = ClerkInk,
    border = ClerkBorder,
    ring = BrandPrimary,
    muted = ClerkMutedSurface,
    neutral = ClerkInk,
    secondaryButtonBackground = Color.White,
    secondaryButtonForeground = ClerkInk,
    shadow = Color(0x260C1C35),
    danger = Color(0xFFC0392B),
    success = Color(0xFF2F7D4F),
    warning = Color(0xFFB7791F),
)

fun hawassaClerkTheme(): ClerkTheme {
    val light = hawassaClerkLightColors()
    return ClerkTheme(
        colors = light,
        lightColors = light,
        // Auth sits on a white surface over a navy backdrop; do not follow system dark Clerk tokens.
        darkColors = light,
        design = ClerkDesign(borderRadius = 12.dp),
    )
}

@Composable
internal fun waterClerkTheme(): ClerkTheme = hawassaClerkTheme()

@Composable
internal fun HawassaClerkAuth(content: @Composable () -> Unit) {
    val clerk = hawassaClerkTheme()
    val scheme = lightColorScheme(
        primary = BrandPrimary,
        onPrimary = Color.White,
        surface = Color.White,
        onSurface = ClerkInk,
        surfaceVariant = ClerkMutedSurface,
        onSurfaceVariant = ClerkMuted,
        outline = ClerkBorder,
        background = Color.White,
        onBackground = ClerkInk,
    )
    MaterialTheme(colorScheme = scheme, content = content)
}