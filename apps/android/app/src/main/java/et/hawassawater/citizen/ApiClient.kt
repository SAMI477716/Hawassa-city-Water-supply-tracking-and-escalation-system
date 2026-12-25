package et.hawassawater.citizen

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.net.HttpURLConnection
import java.net.URL

class ApiException(val status: Int, val code: String?, message: String) : Exception(message)

internal object ApiClient {
    suspend fun request(
        path: String,
        method: String = "GET",
        token: String? = null,
        body: JSONObject? = null,
        idempotencyKey: String? = null,
    ): String = withContext(Dispatchers.IO) {
        val base = BuildConfig.API_BASE_URL.trimEnd('/')
        val normalized = if (path.startsWith("/")) path else "/$path"
        val connection = (URL("$base$normalized").openConnection() as HttpURLConnection).apply {
            setHttpMethod(method)
            connectTimeout = 20_000
            readTimeout = 30_000
            setRequestProperty("Accept", "application/json")
            if (token != null) setRequestProperty("Authorization", "Bearer $token")
            if (idempotencyKey != null) setRequestProperty("Idempotency-Key", idempotencyKey)
            if (body != null) {
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
                outputStream.use { it.write(body.toString().toByteArray()) }
            }
        }
        val status = try { connection.responseCode } catch (cause: Exception) {
            connection.disconnect()
            throw ApiException(0, "network_error", cause.message ?: "Couldn't reach the water service.")
        }
        val stream = try {
            if (status in 200..299) connection.inputStream else connection.errorStream
        } catch (_: Exception) { null }
        val text = try { stream?.bufferedReader()?.use(BufferedReader::readText).orEmpty() } finally { connection.disconnect() }
        if (status !in 200..299) {
            val problem = runCatching { JSONObject(text) }.getOrNull()
            throw ApiException(
                status,
                problem?.optString("code")?.ifBlank { null },
                problem?.optString("detail")?.ifBlank { null }
                    ?: problem?.optString("title")?.ifBlank { null }
                    ?: "Request failed with status $status",
            )
        }
        text
    }

    fun jsonObject(raw: String) = if (raw.isBlank()) JSONObject() else JSONObject(raw)
    fun jsonArray(raw: String) = if (raw.isBlank()) JSONArray() else JSONArray(raw)
}

private fun HttpURLConnection.setHttpMethod(method: String) {
    try {
        requestMethod = method
    } catch (_: java.net.ProtocolException) {
        val field = generateSequence<Class<*>>(javaClass) { it.superclass }
            .firstNotNullOf { type -> runCatching { type.getDeclaredField("method") }.getOrNull() }
        field.isAccessible = true
        field.set(this, method)
    }
}
