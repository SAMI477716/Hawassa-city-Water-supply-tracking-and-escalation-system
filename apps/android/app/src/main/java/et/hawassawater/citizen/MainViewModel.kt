package et.hawassawater.citizen

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.clerk.api.Clerk
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.launchIn

sealed interface AuthState {
    data object Loading : AuthState
    data object SignedOut : AuthState
    data object SignedIn : AuthState
    data class Error(val cause: Throwable) : AuthState
}

class MainViewModel : ViewModel() {
    private val _authState = MutableStateFlow<AuthState>(AuthState.Loading)
    val authState = _authState.asStateFlow()
    init {
        combine(Clerk.isInitialized, Clerk.userFlow, Clerk.initializationError) { initialized, user, error ->
            _authState.value = when {
                error != null -> AuthState.Error(error)
                !initialized -> AuthState.Loading
                user == null -> AuthState.SignedOut
                else -> AuthState.SignedIn
            }
        }.launchIn(viewModelScope)
    }
}
