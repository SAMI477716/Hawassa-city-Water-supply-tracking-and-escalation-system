package et.hawassawater.citizen

import org.junit.Assert.assertEquals
import org.junit.Test

class ApiMappingTest {
    @Test fun mapsCitizenCategoriesAndStatuses() {
        assertEquals("new_connection", categoryCode("New Water Connection", CaseKind.Service))
        assertEquals("unusual_meter_reading", categoryCode("Unusual Meter Reading", CaseKind.Complaint))
        assertEquals("Water-Meter Inspection", categoryName("meter_inspection"))
        assertEquals(CaseStatus.NeedsInformation, mapStatus("awaiting_information"))
        assertEquals(CaseStatus.Completed, mapStatus("closed"))
        assertEquals(CaseStatus.Review, mapStatus("in_progress"))
    }
}
