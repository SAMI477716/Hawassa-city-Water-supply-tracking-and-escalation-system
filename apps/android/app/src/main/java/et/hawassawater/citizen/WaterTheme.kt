package et.hawassawater.citizen

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

internal val WaterBlue = Color(0xFF005F80)
internal val WaterInk = Color(0xFF123E4E)
internal val WaterTeal = Color(0xFF08A5AC)
internal val WaterMuted = Color(0xFF6E8998)
internal val WaterCanvas = Color(0xFFF4F9FB)
internal val WaterPale = Color(0xFFE0F3F5)
internal val WaterBorder = Color(0xFFD9E7ED)
internal val WaterDanger = Color(0xFFD94C4C)
internal val WaterShape = RoundedCornerShape(14.dp)

@Composable fun HawassaTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = lightColorScheme(primary = WaterBlue, onPrimary = Color.White, secondary = WaterTeal, background = WaterCanvas, surface = Color.White, onSurface = WaterInk, onBackground = WaterInk, onSurfaceVariant = WaterMuted, outline = WaterBorder, error = WaterDanger),
        typography = Typography(
            headlineLarge = TextStyle(fontSize = 29.sp, lineHeight = 37.sp, fontWeight = FontWeight.Bold),
            headlineMedium = TextStyle(fontSize = 25.sp, lineHeight = 32.sp, fontWeight = FontWeight.Bold),
            titleLarge = TextStyle(fontSize = 21.sp, lineHeight = 28.sp, fontWeight = FontWeight.Bold),
            titleMedium = TextStyle(fontSize = 16.sp, lineHeight = 22.sp, fontWeight = FontWeight.SemiBold),
            bodyLarge = TextStyle(fontSize = 15.sp, lineHeight = 23.sp),
            bodyMedium = TextStyle(fontSize = 13.sp, lineHeight = 20.sp),
            bodySmall = TextStyle(fontSize = 11.sp, lineHeight = 16.sp),
            labelLarge = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, fontWeight = FontWeight.SemiBold),
            labelSmall = TextStyle(fontSize = 10.sp, lineHeight = 14.sp, fontWeight = FontWeight.Medium),
        ),
        shapes = Shapes(small = RoundedCornerShape(10.dp), medium = WaterShape, large = RoundedCornerShape(22.dp)),
        content = content,
    )
}

@Composable internal fun WaterBrand(modifier: Modifier = Modifier) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Box(Modifier.size(38.dp).background(WaterBlue, RoundedCornerShape(11.dp)), contentAlignment = Alignment.Center) {
            Icon(painterResource(R.drawable.water_mark), null, Modifier.size(26.dp), tint = Color.Unspecified)
        }
        Text("Hawassa Water", color = WaterBlue, style = MaterialTheme.typography.titleMedium)
    }
}

@Composable internal fun PageHeading(title: String, subtitle: String? = null) {
    Text(title, style = MaterialTheme.typography.headlineMedium, color = WaterInk)
    if (subtitle != null) Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = WaterMuted)
}

@Composable internal fun BackBar(title: String, onBack: () -> Unit) {
    Row(Modifier.fillMaxWidth().heightIn(min = 54.dp), verticalAlignment = Alignment.CenterVertically) {
        IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, "Back", tint = WaterInk) }
        Text(title, style = MaterialTheme.typography.titleMedium)
    }
}

@Composable internal fun PageLayout(title: String, onBack: () -> Unit, footer: @Composable ColumnScope.() -> Unit = {}, content: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.fillMaxSize().background(WaterCanvas).imePadding()) {
        BackBar(title, onBack)
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 24.dp).padding(top = 14.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp), content = content)
        Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp).padding(top = 8.dp, bottom = 18.dp), verticalArrangement = Arrangement.spacedBy(10.dp), content = footer)
    }
}

@Composable internal fun PrimaryAction(label: String, onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true) {
    Button(onClick, modifier.fillMaxWidth().heightIn(min = 52.dp), enabled = enabled, shape = WaterShape) { Text(label) }
}
@Composable internal fun SecondaryAction(label: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    OutlinedButton(onClick, modifier.fillMaxWidth().heightIn(min = 50.dp), shape = WaterShape, border = BorderStroke(1.dp, WaterBorder), colors = ButtonDefaults.outlinedButtonColors(containerColor = Color.White)) { Text(label) }
}
@Composable internal fun InfoNote(text: String, error: Boolean = false, icon: ImageVector = Icons.Outlined.Info) {
    Row(Modifier.fillMaxWidth().background(if (error) Color(0xFFFFE9E8) else WaterPale, RoundedCornerShape(12.dp)).padding(14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.Top) {
        Icon(icon, null, Modifier.size(19.dp), tint = if (error) WaterDanger else WaterTeal)
        Text(text, style = MaterialTheme.typography.bodySmall, color = if (error) WaterDanger else WaterTeal)
    }
}
@Composable internal fun WhiteCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Surface(modifier.fillMaxWidth(), color = Color.White, shape = WaterShape, border = BorderStroke(1.dp, WaterBorder.copy(alpha = .65f))) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp), content = content)
    }
}
@Composable internal fun Field(label: String, value: String, onChange: (String) -> Unit, placeholder: String = "", error: String? = null, lines: Int = 1, readOnly: Boolean = false) {
    val interaction = remember { MutableInteractionSource() }
    val focused by interaction.collectIsFocusedAsState()
    Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
        Text(label, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Medium)
        BasicTextField(value, onChange,
            Modifier.fillMaxWidth().testTag("field:$label")
                .semantics { contentDescription = label; if (error != null) error(error) }
                .background(Color.White, RoundedCornerShape(11.dp))
                .border(if (focused) 1.5.dp else 1.dp, if (error != null) WaterDanger else if (focused) WaterBlue else WaterBorder, RoundedCornerShape(11.dp))
                .heightIn(min = if (lines == 1) 48.dp else 96.dp).padding(horizontal = 14.dp, vertical = 13.dp),
            readOnly = readOnly, minLines = lines, singleLine = lines == 1,
            interactionSource = interaction, cursorBrush = SolidColor(WaterBlue),
            keyboardOptions = KeyboardOptions(keyboardType = if (label.contains("Phone", true)) KeyboardType.Phone else KeyboardType.Text),
            textStyle = MaterialTheme.typography.bodyMedium.copy(color = WaterInk),
            decorationBox = { innerField -> Box { if (value.isEmpty()) Text(placeholder, color = WaterMuted, style = MaterialTheme.typography.bodyMedium); innerField() } },
        )
        if (error != null) Text(error, color = WaterDanger, style = MaterialTheme.typography.bodySmall)
    }
}
@Composable internal fun StatusBadge(status: CaseStatus) {
    val copy = LocalCopy.current
    val fg = when (status) { CaseStatus.Review -> Color(0xFF9E6D20); CaseStatus.NeedsInformation -> WaterDanger; CaseStatus.Completed -> WaterTeal }
    val bg = when (status) { CaseStatus.Review -> Color(0xFFFFF1D9); CaseStatus.NeedsInformation -> Color(0xFFFFE9E8); CaseStatus.Completed -> WaterPale }
    Text(copy.status(status), Modifier.background(bg, RoundedCornerShape(5.dp)).padding(horizontal = 7.dp, vertical = 4.dp), color = fg, style = MaterialTheme.typography.labelSmall)
}
