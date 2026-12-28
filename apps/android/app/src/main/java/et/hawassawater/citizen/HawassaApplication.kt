package et.hawassawater.citizen

import android.app.Application
import com.clerk.api.Clerk

class HawassaApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        Clerk.initialize(
            this,
            publishableKey = BuildConfig.CLERK_PUBLISHABLE_KEY,
            theme = hawassaClerkTheme(),
        )
    }
}
