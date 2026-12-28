package et.hawassawater.citizen

import android.graphics.Bitmap
import android.view.inputmethod.InputMethodManager
import androidx.activity.ComponentActivity
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.*
import org.junit.Rule
import org.junit.Test
import java.io.File

class CitizenUiTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()

    private fun snapshot(name: String) {
        compose.waitForIdle()
        val image = compose.onRoot().captureToImage().asAndroidBitmap()
        val folder = InstrumentationRegistry.getInstrumentation().targetContext.getExternalFilesDir("ui-review")!!
        folder.mkdirs()
        File(folder, "$name.png").outputStream().use { image.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }
    private fun showApp(store: CitizenStore) {
        val themeState = ThemeState()
        compose.setContent {
            HawassaTheme(darkTheme = themeState.isDark(false)) {
                CompositionLocalProvider(LocalThemeState provides themeState) {
                    Surface(Modifier.fillMaxSize(), color = P.canvas) { CitizenApp(store) }
                }
            }
        }
    }
    private fun fill(label: String, value: String) {
        compose.onNodeWithTag("field:$label").performScrollTo().performTextReplacement(value)
        compose.runOnIdle {
            compose.activity.getSystemService(InputMethodManager::class.java)
                .hideSoftInputFromWindow(compose.activity.window.decorView.windowToken, 0)
        }
    }

    @Test fun serviceValidationSubmissionAndTracking() {
        val store = CitizenStore(initialProfile = ContactProfile("Hana Tadesse", "hana.demo@example.test"))
        showApp(store)
        compose.onNodeWithText("Hello, Hana").assertIsDisplayed()
        snapshot("01-home")
        compose.onNodeWithText("New Service\nRequest").performClick()
        snapshot("02-choose-service")
        compose.onNodeWithText("Continue").performClick()
        snapshot("03-service-form")
        compose.onNodeWithText("Submit Request").performClick()
        compose.onNodeWithText("Check the highlighted fields to continue.").assertExists()
        assertEquals(4, store.cases.size)
        fill("Service location *", "Tabor, near primary school")
        fill("Description *", "Please connect my home to the water supply.")
        compose.onNodeWithText("Submit Request").performClick()
        compose.onNodeWithText("Request submitted").assertIsDisplayed()
        snapshot("04-request-submitted")
        assertEquals(5, store.cases.size)
        assertEquals("Tabor, near primary school", store.cases.first().location)
        compose.onNodeWithText("Track Request").performClick()
        compose.onNodeWithText(store.cases.first().reference).assertIsDisplayed()
        snapshot("05-track-request")
    }

    @Test fun complaintFiltersNotificationsAndProfile() {
        val store = CitizenStore(initialProfile = ContactProfile("Hana Tadesse", "hana.demo@example.test", "+251 911 234 567", "Tabor · Kebele 05"))
        showApp(store)
        compose.onNodeWithText("Submit\nComplaint").performClick()
        compose.onNodeWithText("Unusual Meter Reading").performClick()
        snapshot("06-complaint-form")
        fill("Description *", "My meter reading is unusually high this month.")
        compose.onNodeWithText("Submit Complaint").performClick()
        compose.onNodeWithText("Complaint received").assertIsDisplayed()
        assertEquals(CaseKind.Complaint, store.cases.first().kind)
        compose.onNodeWithText("Back to Home").performClick()
        compose.onNodeWithText("My Requests").performClick()
        compose.onNodeWithText("Services").performClick()
        compose.onNodeWithText("Unusual Meter Reading").assertDoesNotExist()
        snapshot("07-my-requests")
        compose.onNodeWithText("Complaints").performClick()
        compose.onNodeWithText("New Water Connection").assertDoesNotExist()
        compose.onNodeWithText("Notifications").performClick()
        snapshot("08-notifications")
        compose.onAllNodesWithText("Mark as read").assertCountEquals(store.notices.count { !it.read })
        compose.onNodeWithText("Mark all as read").performClick()
        compose.onAllNodesWithText("Mark as read").assertCountEquals(0)
        assertTrue(store.notices.all { it.read })
        compose.onNodeWithText("Profile").performClick()
        snapshot("09-profile")
        compose.onNodeWithText("Settings").performScrollTo().performClick()
        compose.onNodeWithText("Appearance").assertIsDisplayed()
        compose.onNodeWithText("Dark").performClick()
        compose.onNodeWithContentDescription("Back").performClick()
        compose.onNodeWithText("Hana Tadesse").assertIsDisplayed()
        compose.onNodeWithText("Your properties").performScrollTo().performClick()
        compose.onNodeWithText("Live API required to store a property claim.").assertIsDisplayed()
        compose.onNodeWithText("Link another property").performClick()
        compose.onNodeWithText("Request a property link").assertIsDisplayed()
        compose.onNodeWithContentDescription("Back").performClick()
        compose.onNodeWithText("Edit profile").performClick()
        fill("Full Name *", "Hana Demo")
        compose.onNodeWithText("Save Changes").performClick()
        compose.onNodeWithText("Hana Demo").assertIsDisplayed()
        assertEquals("Hana Demo", store.profile.name)
    }

    @Test fun informationAndEscalationKeepTheOriginalRequest() {
        val store = CitizenStore()
        showApp(store)
        compose.onNodeWithText("My Requests").performClick()
        compose.onNodeWithText("Water-Meter Inspection").performClick()
        compose.onNodeWithText("Provide Information").performScrollTo().performClick()
        fill("Your message *", "The meter number is 12345, next to the front gate.")
        compose.onNodeWithText("Send Information").performClick()
        compose.onNodeWithText("Information sent").assertIsDisplayed()
        assertEquals(CaseStatus.Review, store.cases.first { it.reference == "HW-2026-0097" }.status)
        compose.onNodeWithText("Back to My Requests").performClick()
        compose.onNodeWithText("New Water Connection").performClick()
        compose.onNodeWithText("Follow up / Escalate").performScrollTo().performClick()
        snapshot("10-follow-up")
        fill("Message *", "Please share an update on my connection request.")
        compose.onNodeWithText("Request Escalation").performClick()
        compose.onNodeWithText("Escalation requested").assertIsDisplayed()
        assertEquals(4, store.cases.size)
        assertTrue(store.cases.first { it.reference == "HW-2026-0142" }.escalated)
    }

    @Test fun welcomeScreenMatchesReference() {
        compose.setContent { HawassaTheme { Surface(Modifier.fillMaxSize(), color = WaterCanvas) { WelcomeFlow() } } }
        compose.onNodeWithText("Water services,\nwithout the wait.").assertIsDisplayed()
        compose.onNodeWithText("Get Started").assertIsDisplayed()
        snapshot("00-welcome")
    }

    @Test fun demoWorkspaceSurvivesReopeningWithoutLeakingBetweenAccounts() {
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val name = "ui_persistence_${java.util.UUID.randomUUID()}"
        val preferences = context.getSharedPreferences(name, 0)
        try {
            val original = CitizenStore(preferences, ContactProfile("Demo Citizen", "demo@example.test"))
            val row = original.submit(serviceNames[0], CaseKind.Service, "Tabor", "Please connect my home to the water supply.", "meter.jpg", "", "ACCOUNT-123")
            original.updateProfile(original.profile.copy(location = "Kebele 05"))
            val restored = CitizenStore(preferences)
            assertEquals(row, restored.cases.first())
            assertEquals("ACCOUNT-123", restored.cases.first().accountNumber)
            assertEquals("Kebele 05", restored.profile.location)
            assertEquals(row.reference, restored.notices.first().reference)
            assertFalse(CitizenStore().cases.any { it.reference == row.reference })
        } finally { preferences.edit().clear().commit() }
    }
}
