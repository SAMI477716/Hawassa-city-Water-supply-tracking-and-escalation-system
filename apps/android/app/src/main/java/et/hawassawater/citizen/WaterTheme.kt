package et.hawassawater.citizen

import android.app.Activity
import android.content.SharedPreferences
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.core.view.WindowCompat
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

internal val WaterBlue = Color(0xFF0C3D42)
internal val WaterInk = Color(0xFF24343C)
internal val WaterTeal = Color(0xFF007AC9)
internal val LoginInk = Color(0xFFE7F4F6)
internal val LoginMuted = Color(0xFFCFE3EA)
internal val LoginAccent = Color(0xFF8FD4F8)
/** Primary brand (aligned with citizen/staff web). */
internal val BrandPrimary = Color(0xFF007AC9)
internal val TelegramBlue = BrandPrimary
internal val WaterMuted = Color(0xFF5C6B73)
internal val WaterCanvas = Color(0xFFE7F0F1)
internal val WaterPale = Color(0xFFD7EEEE)
internal val WaterBorder = Color(0xFFD0DDE0)
internal val WaterDanger = Color(0xFFC0392B)
internal val WaterShape = RoundedCornerShape(16.dp)

internal data class WaterPalette(
    val isDark: Boolean,
    val navy: Color,
    val teal: Color,
    val ink: Color,
    val muted: Color,
    val canvas: Color,
    val surface: Color,
    val border: Color,
    val pale: Color,
    val danger: Color,
    val onNavy: Color,
    val headerMuted: Color,
    val unread: Color,
)

internal val LightPalette = WaterPalette(
    isDark = false,
    navy = Color(0xFF0C1C35),
    teal = Color(0xFF007AC9),
    ink = Color(0xFF24343C),
    muted = Color(0xFF5C6B73),
    canvas = Color(0xFFE7F0F1),
    surface = Color(0xFFFFFFFF),
    border = Color(0xFFD0DDE0),
    pale = Color(0xFFD7EEEE),
    danger = Color(0xFFC0392B),
    onNavy = Color.White,
    headerMuted = Color(0xFF8CD9E3),
    unread = Color(0xFFD7EEEE),
)

internal val DarkPalette = WaterPalette(
    isDark = true,
    navy = Color(0xFF5ECAC6),
    teal = Color(0xFF5ECAC6),
    ink = Color(0xFFE7F3F7),
    muted = Color(0xFFB7CDD5),
    canvas = Color(0xFF07141C),
    surface = Color(0xFF0E2430),
    border = Color(0xFF2A4450),
    pale = Color(0xFF12303A),
    danger = Color(0xFFE36B74),
    onNavy = Color(0xFF042C3C),
    headerMuted = Color(0xFF8CD9E3),
    unread = Color(0xFF143028),
)

enum class ThemeChoice { System, Light, Dark }

class ThemeState(private val preferences: SharedPreferences? = null) {
    var choice by mutableStateOf(parse(preferences?.getString("theme", "system")))
        private set

    fun applyChoice(value: ThemeChoice) {
        choice = value
        preferences?.edit()?.putString("theme", value.name.lowercase())?.apply()
    }

    fun isDark(systemDark: Boolean) = when (choice) {
        ThemeChoice.System -> systemDark
        ThemeChoice.Light -> false
        ThemeChoice.Dark -> true
    }

    private fun parse(raw: String?) = when (raw) {
        "light" -> ThemeChoice.Light
        "dark" -> ThemeChoice.Dark
        else -> ThemeChoice.System
    }
}

internal val LocalPalette = staticCompositionLocalOf { LightPalette }
internal val LocalThemeState = staticCompositionLocalOf { ThemeState() }

internal val P: WaterPalette
    @Composable get() = LocalPalette.current

@Composable
internal fun LoginBackdrop(modifier: Modifier = Modifier, content: @Composable BoxScope.() -> Unit) {
    Box(
        modifier.background(
            Brush.linearGradient(
                colors = listOf(Color(0xF00A1628), Color(0xD80C1C35), Color(0xB3007AC9)),
                start = Offset.Zero,
                end = Offset(900f, 1400f),
            ),
        ),
        content = content,
    )
}

@Composable
internal fun LoginHeroCopy(
    modifier: Modifier = Modifier,
    compact: Boolean = false,
    horizontalAlignment: Alignment.Horizontal = Alignment.Start,
) {
    Column(
        modifier,
        horizontalAlignment = horizontalAlignment,
        verticalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 10.dp),
    ) {
        WaterBrand(lightOnNavy = true)
        Text(
            "HAWASSA WATER · CITIZEN PORTAL",
            color = LoginAccent,
            style = MaterialTheme.typography.labelMedium,
        )
        Text(
            if (compact) "Every request matters.\nEvery update counts." else "Every Request Matters.\nEvery Update Counts.",
            color = Color.White,
            style = if (compact) MaterialTheme.typography.headlineMedium else MaterialTheme.typography.headlineLarge,
        )
        Text(
            "Apply, report, and follow your water-service request - one trusted connection for Hawassa.",
            color = LoginMuted,
            style = MaterialTheme.typography.bodyLarge,
        )
        if (!compact) {
            Text(
                "Submit. Track. Follow up. Stay informed.",
                color = LoginInk,
                style = MaterialTheme.typography.bodyMedium,
                fontWeight = FontWeight.SemiBold,
            )
        }
    }
}

@Composable fun HawassaTheme(darkTheme: Boolean = false, content: @Composable () -> Unit) {
    val palette = if (darkTheme) DarkPalette else LightPalette
    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as? Activity)?.window ?: return@SideEffect
            window.statusBarColor = Color(0xFF0C3D42).toArgb()
            window.navigationBarColor = palette.canvas.toArgb()
            WindowCompat.getInsetsController(window, view).apply {
                isAppearanceLightStatusBars = false
                isAppearanceLightNavigationBars = !darkTheme
            }
        }
    }
    CompositionLocalProvider(LocalPalette provides palette) {
        MaterialTheme(
            colorScheme = if (darkTheme) darkColorScheme(
                primary = palette.teal,
                onPrimary = palette.onNavy,
                secondary = palette.teal,
                background = palette.canvas,
                surface = palette.surface,
                onSurface = palette.ink,
                onBackground = palette.ink,
                onSurfaceVariant = palette.muted,
                outline = palette.border,
                error = palette.danger,
            ) else lightColorScheme(
                primary = palette.navy,
                onPrimary = Color.White,
                secondary = palette.teal,
                background = palette.canvas,
                surface = palette.surface,
                onSurface = palette.ink,
                onBackground = palette.ink,
                onSurfaceVariant = palette.muted,
                outline = palette.border,
                error = palette.danger,
            ),
            typography = Typography(
                headlineLarge = TextStyle(fontSize = 32.sp, lineHeight = 40.sp, fontWeight = FontWeight.Bold),
                headlineMedium = TextStyle(fontSize = 28.sp, lineHeight = 36.sp, fontWeight = FontWeight.Bold),
                titleLarge = TextStyle(fontSize = 23.sp, lineHeight = 30.sp, fontWeight = FontWeight.Bold),
                titleMedium = TextStyle(fontSize = 18.sp, lineHeight = 24.sp, fontWeight = FontWeight.SemiBold),
                bodyLarge = TextStyle(fontSize = 17.sp, lineHeight = 26.sp),
                bodyMedium = TextStyle(fontSize = 16.sp, lineHeight = 24.sp),
                bodySmall = TextStyle(fontSize = 14.sp, lineHeight = 20.sp),
                labelLarge = TextStyle(fontSize = 16.sp, lineHeight = 22.sp, fontWeight = FontWeight.SemiBold),
                labelMedium = TextStyle(fontSize = 15.sp, lineHeight = 20.sp, fontWeight = FontWeight.Medium),
                labelSmall = TextStyle(fontSize = 13.sp, lineHeight = 18.sp, fontWeight = FontWeight.Medium),
            ),
            shapes = Shapes(small = RoundedCornerShape(10.dp), medium = WaterShape, large = RoundedCornerShape(22.dp)),
            content = content,
        )
    }
}

@Composable internal fun WaterBrand(modifier: Modifier = Modifier, lightOnNavy: Boolean = false) {
    val p = P
    val title = if (lightOnNavy) Color.White else p.navy
    Row(modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Box(
            Modifier.size(40.dp).background(if (lightOnNavy) Color.White.copy(alpha = .14f) else p.navy, RoundedCornerShape(12.dp)),
            contentAlignment = Alignment.Center,
        ) {
            Icon(painterResource(R.drawable.water_mark), null, Modifier.size(26.dp), tint = Color.Unspecified)
        }
        Column {
            Text("Hawassa Water", color = title, style = MaterialTheme.typography.titleMedium)
            Text("Citizen", color = if (lightOnNavy) Color(0xFF8CD9E3) else p.muted, style = MaterialTheme.typography.labelSmall)
        }
    }
}

@Composable internal fun PageHeading(title: String, subtitle: String? = null) {
    val p = P
    Text(title, style = MaterialTheme.typography.headlineMedium, color = p.ink)
    if (subtitle != null) Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = p.muted)
}

@Composable internal fun BackBar(title: String, onBack: () -> Unit) {
    val p = P
    Row(Modifier.fillMaxWidth().heightIn(min = 54.dp), verticalAlignment = Alignment.CenterVertically) {
        IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "Back", tint = p.ink) }
        Text(title, style = MaterialTheme.typography.titleMedium, color = p.ink)
    }
}

@Composable internal fun PageLayout(title: String, onBack: () -> Unit, footer: @Composable ColumnScope.() -> Unit = {}, content: @Composable ColumnScope.() -> Unit) {
    val p = P
    Column(Modifier.fillMaxSize().background(p.canvas).imePadding()) {
        BackBar(title, onBack)
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 24.dp).padding(top = 14.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp), content = content)
        Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp).padding(top = 8.dp, bottom = 18.dp), verticalArrangement = Arrangement.spacedBy(10.dp), content = footer)
    }
}

@Composable internal fun PrimaryAction(label: String, onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true) {
    Button(onClick, modifier.fillMaxWidth().heightIn(min = 56.dp), enabled = enabled, shape = WaterShape, colors = ButtonDefaults.buttonColors(containerColor = P.navy, contentColor = if (P.isDark) P.onNavy else Color.White)) {
        Text(label, style = MaterialTheme.typography.labelLarge)
    }
}

@Composable internal fun SecondaryAction(label: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    val p = P
    OutlinedButton(onClick, modifier.fillMaxWidth().heightIn(min = 54.dp), shape = WaterShape, border = BorderStroke(1.dp, p.border), colors = ButtonDefaults.outlinedButtonColors(containerColor = p.surface, contentColor = p.navy)) {
        Text(label, style = MaterialTheme.typography.labelLarge)
    }
}

@Composable internal fun InfoNote(text: String, error: Boolean = false, icon: ImageVector = Icons.Outlined.Info) {
    val p = P
    Row(Modifier.fillMaxWidth().background(if (error) p.danger.copy(alpha = .14f) else p.pale, RoundedCornerShape(12.dp)).padding(14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.Top) {
        Icon(icon, null, Modifier.size(19.dp), tint = if (error) p.danger else p.teal)
        Text(text, style = MaterialTheme.typography.bodyMedium, color = if (error) p.danger else p.ink)
    }
}

@Composable internal fun WhiteCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    val p = P
    Surface(modifier.fillMaxWidth(), color = p.surface, shape = WaterShape, border = BorderStroke(1.dp, p.border.copy(alpha = .8f)), shadowElevation = if (p.isDark) 0.dp else 1.dp) {
        Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp), content = content)
    }
}

@Composable internal fun Field(label: String, value: String, onChange: (String) -> Unit, placeholder: String = "", error: String? = null, lines: Int = 1, readOnly: Boolean = false) {
    val p = P
    val interaction = remember { MutableInteractionSource() }
    val focused by interaction.collectIsFocusedAsState()
    Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
        Text(label, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold, color = p.ink)
        BasicTextField(
            value, onChange,
            Modifier.fillMaxWidth().testTag("field:$label")
                .semantics { contentDescription = label; if (error != null) error(error) }
                .background(p.surface, RoundedCornerShape(11.dp))
                .border(if (focused) 1.5.dp else 1.dp, if (error != null) p.danger else if (focused) p.teal else p.border, RoundedCornerShape(11.dp))
                .heightIn(min = if (lines == 1) 52.dp else 104.dp).padding(horizontal = 16.dp, vertical = 14.dp),
            readOnly = readOnly, minLines = lines, singleLine = lines == 1,
            interactionSource = interaction, cursorBrush = SolidColor(p.teal),
            keyboardOptions = KeyboardOptions(keyboardType = if (label.contains("Phone", true)) KeyboardType.Phone else KeyboardType.Text),
            textStyle = MaterialTheme.typography.bodyMedium.copy(color = p.ink),
            decorationBox = { innerField -> Box { if (value.isEmpty()) Text(placeholder, color = p.muted, style = MaterialTheme.typography.bodyMedium); innerField() } },
        )
        if (error != null) Text(error, color = p.danger, style = MaterialTheme.typography.bodySmall)
    }
}

@Composable internal fun StatusBadge(status: CaseStatus) {
    val copy = LocalCopy.current
    val p = P
    val fg = when (status) {
        CaseStatus.Review -> if (p.isDark) Color(0xFFF6C177) else Color(0xFFB7791F)
        CaseStatus.NeedsInformation -> p.danger
        CaseStatus.Completed -> p.teal
    }
    val bg = when (status) {
        CaseStatus.Review -> if (p.isDark) Color(0xFF3A2A12) else Color(0xFFFFF1D9)
        CaseStatus.NeedsInformation -> p.danger.copy(alpha = .16f)
        CaseStatus.Completed -> p.pale
    }
    Text(copy.status(status), Modifier.background(bg, RoundedCornerShape(5.dp)).padding(horizontal = 8.dp, vertical = 5.dp), color = fg, style = MaterialTheme.typography.labelMedium)
}
