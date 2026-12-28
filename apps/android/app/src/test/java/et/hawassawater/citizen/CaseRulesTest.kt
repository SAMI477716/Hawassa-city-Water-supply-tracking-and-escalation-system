package et.hawassawater.citizen

import org.junit.Assert.*
import org.junit.Test

class CaseRulesTest {
    @Test fun serviceRequiresLocationAndMeaningfulDescription() {
        assertFalse(CaseRules.validService(" ", "Please connect my home"))
        assertFalse(CaseRules.validService("Tabor", "         a "))
        assertTrue(CaseRules.validService("Tabor", "Please connect my home"))
    }
    @Test fun searchCombinesTypeAndCaseInsensitiveReferenceOrCategory() {
        val rows = sampleCases()
        assertEquals(listOf("HW-C-2026-0058"), CaseRules.filter(rows, " meter reading ", CaseKind.Complaint).map { it.reference })
        assertEquals(1, CaseRules.filter(rows, "hw-2026-0142", CaseKind.Service).size)
        assertTrue(CaseRules.filter(rows, "0058", CaseKind.Service).isEmpty())
        assertEquals(3, CaseRules.filter(rows, "", CaseKind.Service).size)
    }
    @Test fun completedCasesAndDuplicateEscalationsCannotEscalate() {
        val row = sampleCases()[1]
        assertTrue(CaseRules.canEscalate(row))
        assertFalse(CaseRules.canEscalate(row.copy(escalated = true)))
        assertFalse(CaseRules.canFollowUp(row.copy(status = CaseStatus.Completed)))
        assertFalse(CaseRules.canFollowUp(row.copy(overdue = false)))
    }
    @Test fun informationResponseRestoresReviewWithoutChangingIdentity() {
        val row = sampleCases()[2]
        val updated = CaseRules.provideInformation(row, "The meter number is 12345")
        assertEquals(CaseStatus.Review, updated.status)
        assertEquals(row.reference, updated.reference)
        assertEquals(row.date, updated.date)
        assertTrue(updated.update.contains("12345"))
    }
    @Test(expected = IllegalArgumentException::class) fun informationCannotBeAddedToCompletedCase() {
        CaseRules.provideInformation(sampleCases().last(), "Extra information for this case")
    }
    @Test fun propertyClaimRequiresLabelAddressAndBranch() {
        assertFalse(CaseRules.validClaim("A", "Kebele 05 near school", "branch-1"))
        assertFalse(CaseRules.validClaim("Home", "Short", "branch-1"))
        assertFalse(CaseRules.validClaim("Home", "Kebele 05 near school", " "))
        assertTrue(CaseRules.validClaim("Family shop", "Kebele 05, near Tabor school", "branch-1"))
    }

    @Test fun searchAlsoMatchesLocalizedCategoryNames() {
        val rows = sampleCases()
        assertEquals(1, CaseRules.filter(rows, "አዲስ የውሃ ግንኙነት", CaseKind.Service) { copyFor("am").category(it) }.size)
    }

    @Test fun referencesAreUniqueAcrossRapidSubmissions() {
        val values = (1..1000).map { newReference(CaseKind.Complaint) }
        assertEquals(1000, values.toSet().size)
        assertTrue(values.all { it.startsWith("HW-C-") })
    }

    @Test fun markAsReadAndMarkAllClearUnreadNotices() {
        val store = CitizenStore()
        assertTrue(store.notices.any { !it.read })
        store.markRead(store.notices.first { !it.read }.id)
        assertTrue(store.notices.any { it.read })
        store.markAllRead()
        assertTrue(store.notices.all { it.read })
        assertFalse(store.notices.any { !it.read })
    }

    @Test fun themeChoiceFollowsSystemUntilOverridden() {
        val theme = ThemeState()
        assertFalse(theme.isDark(false))
        assertTrue(theme.isDark(true))
        theme.applyChoice(ThemeChoice.Light)
        assertFalse(theme.isDark(true))
        theme.applyChoice(ThemeChoice.Dark)
        assertTrue(theme.isDark(false))
        theme.applyChoice(ThemeChoice.System)
        assertTrue(theme.isDark(true))
    }
}
