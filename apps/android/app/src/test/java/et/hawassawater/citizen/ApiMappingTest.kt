package et.hawassawater.citizen

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Test

class ApiMappingTest {
    @Test fun mapsCitizenCategoriesAndStatuses() {
        assertEquals("new_connection", categoryCode("New Water Connection", CaseKind.Service))
        assertEquals("unusual_meter_reading", categoryCode("Unusual Meter Reading", CaseKind.Complaint))
        assertEquals("new_sewerage_connection", categoryCode("New Sewerage Connection", CaseKind.Service))
        assertEquals("sewerage_blockage", categoryCode("Sewerage Blockage / Overflow", CaseKind.Service))
        assertEquals("Water-Meter Inspection", categoryName("meter_inspection"))
        assertEquals("Sewerage Line Inspection", categoryName("sewerage_line_inspection"))
        assertEquals(CaseStatus.NeedsInformation, mapStatus("awaiting_information"))
        assertEquals(CaseStatus.Completed, mapStatus("closed"))
        assertEquals(CaseStatus.Review, mapStatus("in_progress"))
    }

    @Test fun localizesChromeWithoutChangingEnglishCategoryKeys() {
        val am = copyFor("am")
        val sid = copyFor("sid")
        assertEquals("መነሻ", am.navHome)
        assertEquals("Umi", sid.navHome)
        assertEquals("Hello, Hana", copyFor("en").hello("Hana"))
        assertEquals("አዲስ የውሃ ግንኙነት", am.category("New Water Connection"))
        assertEquals("Haaro dancha xaado", sid.category("New Water Connection"))
        assertEquals("new_connection", categoryCode("New Water Connection", CaseKind.Service))
        assertNotEquals("አዲስ የውሃ ግንኙነት", categoryName("new_connection"))
        assertEquals("Submit Request", copyFor("en").submitRequest)
        assertEquals("evidence.jpg", safeFileName("የቆጣሪ.jpg"))
        assertEquals("meter.png", safeFileName("meter.png"))
    }
}
