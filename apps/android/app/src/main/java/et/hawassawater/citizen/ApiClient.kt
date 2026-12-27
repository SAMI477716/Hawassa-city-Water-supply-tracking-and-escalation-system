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
        val connection = open(path, method, token, idempotencyKey)
        if (body != null) {
            connection.doOutput = true
            connection.setRequestProperty("Content-Type", "application/json")
            connection.outputStream.use { it.write(body.toString().toByteArray()) }
        }
        connection.readBody()
    }

    suspend fun upload(
        path: String,
        token: String,
        fileName: String,
        contentType: String,
        bytes: ByteArray,
    ): String = withContext(Dispatchers.IO) {
        val boundary = "----HawassaBoundary${System.nanoTime()}"
        val header = buildString {
            append("--$boundary\r\n")
            append("Content-Disposition: form-data; name=\"file\"; filename=\"${safeFileName(fileName)}\"\r\n")
            append("Content-Type: $contentType\r\n\r\n")
        }.toByteArray()
        val footer = "\r\n--$boundary--\r\n".toByteArray()
        val connection = open(path, "POST", token, null).apply {
            connectTimeout = 20_000
            readTimeout = 60_000
            doOutput = true
            setRequestProperty("Content-Type", "multipart/form-data; boundary=$boundary")
            setFixedLengthStreamingMode(header.size + bytes.size + footer.size)
        }
        connection.outputStream.use { out ->
            out.write(header)
            out.write(bytes)
            out.write(footer)
        }
        connection.readBody()
    }

    fun jsonObject(raw: String) = if (raw.isBlank()) JSONObject() else JSONObject(raw)
    fun jsonArray(raw: String) = if (raw.isBlank()) JSONArray() else JSONArray(raw)
}

internal fun safeFileName(name: String): String {
    val cleaned = name.replace(Regex("[\\r\\n\"]"), "").ifBlank { "evidence" }.take(200)
    if (cleaned.all { it.code < 128 }) return cleaned
    val ext = cleaned.substringAfterLast('.', "").lowercase()
    return if (ext in setOf("jpg", "jpeg", "png", "pdf")) "evidence.$ext" else "evidence"
}

private fun open(path: String, method: String, token: String?, idempotencyKey: String?): HttpURLConnection {
    val base = BuildConfig.API_BASE_URL.trimEnd('/')
    val normalized = if (path.startsWith("/")) path else "/$path"
    return (URL("$base$normalized").openConnection() as HttpURLConnection).apply {
        setHttpMethod(method)
        connectTimeout = 20_000
        readTimeout = 30_000
        setRequestProperty("Accept", "application/json")
        if (token != null) setRequestProperty("Authorization", "Bearer $token")
        if (idempotencyKey != null) setRequestProperty("Idempotency-Key", idempotencyKey)
    }
}

private fun HttpURLConnection.readBody(): String {
    val status = try { responseCode } catch (cause: Exception) {
        disconnect()
        throw ApiException(0, "network_error", cause.message ?: "Couldn't reach the water service.")
    }
    val stream = try {
        if (status in 200..299) inputStream else errorStream
    } catch (_: Exception) { null }
    val text = try { stream?.bufferedReader()?.use(BufferedReader::readText).orEmpty() } finally { disconnect() }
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
    return text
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
