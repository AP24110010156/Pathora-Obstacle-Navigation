package pathora;

import java.net.URI;
import java.net.http.*;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.sql.SQLException;
import java.util.*;

/** Test HTTP integration and frontend serving without a downloaded JDBC jar. */
public class ServerSmokeTest {
    private static final Map<Long, Profile> mem = new TreeMap<>();
    private static long nextId = 1;
    private static final String BASE = "http://127.0.0.1:18765";
    private static final HttpClient CLIENT = HttpClient.newHttpClient();

    private static class MemoryProfiles implements ProfileRepository {
        public List<Profile> list() { List<Profile> out = new ArrayList<>(mem.values()); Collections.reverse(out); return out; }
        public Optional<Profile> get(long id) { return Optional.ofNullable(mem.get(id)); }
        public Profile create(String n, String p, String e, byte[] avatar, String mime) {
            long id = nextId++;
            Profile entry = new Profile(id, n, p, e, avatar, mime, "now", "now");
            mem.put(id, entry);
            return entry;
        }
        public Optional<Profile> update(long id, String n, String p, String e, byte[] avatar, String mime) {
            if (!mem.containsKey(id)) return Optional.empty();
            Profile entry = new Profile(id, n, p, e, avatar, mime, "now", "later");
            mem.put(id, entry);
            return Optional.of(entry);
        }
        public boolean delete(long id) { return mem.remove(id) != null; }
    }

    private static HttpResponse<String> send(String method, String path, String body, String origin) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(BASE + path));
        if (origin != null) b.header("Origin", origin);
        if (body != null) b.header("Content-Type", "application/x-www-form-urlencoded");
        b.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));
        return CLIENT.send(b.build(), HttpResponse.BodyHandlers.ofString());
    }

    private static String params(String n, String email, String avatar) {
        return "fullName=" + enc(n) + "&phone=" + enc("+91 123 456 7890") + "&email=" + enc(email) + "&avatar=" + enc(avatar);
    }
    private static String enc(String s) { return URLEncoder.encode(s, StandardCharsets.UTF_8); }
    private static void eq(int got, int expected) { if (got != expected) throw new AssertionError("Unexpected HTTP status " + got + " != " + expected); }
    private static void has(String text, String fragment) { if (!text.contains(fragment)) throw new AssertionError("Missing: " + fragment + " in " + text.substring(0, Math.min(text.length(),250))); }

    public static void main(String[] args) throws Exception {
        PathoraServer service = new PathoraServer(new MemoryProfiles(), Path.of("frontend/dist"), 18765);
        service.start();
        try {
            eq(send("GET", "/api/health", null, null).statusCode(), 200);
            HttpResponse<String> index = send("GET", "/", null, null);
            eq(index.statusCode(), 200); has(index.body(), "profile-enhancement.js"); has(index.body(), "assets/index-");
            eq(send("GET", "/profile-enhancement.js", null, null).statusCode(), 200);
            eq(send("GET", "/profile-enhancement.css", null, null).statusCode(), 200);
            eq(send("GET", "/api/profiles", null, null).statusCode(), 200);
            // Tiny valid image; data URI travels through Java and is retained in record.
            String png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL/nwAAAABJRU5ErkJggg==";
            HttpResponse<String> created = send("POST", "/api/profiles", params("Asha O'Neil", "a@example.com", png), "http://127.0.0.1:8765");
            eq(created.statusCode(), 201); has(created.body(), "Asha O'Neil"); has(created.body(), "data:image/png;base64,");
            eq(send("POST", "/api/profiles", params("Second Profile", "", ""), null).statusCode(), 201);
            has(send("GET", "/api/profiles", null, null).body(), "Second Profile");
            HttpResponse<String> update = send("PUT", "/api/profiles/1", params("Asha Updated", "x@y.com", png), null);
            eq(update.statusCode(), 200); has(update.body(), "Asha Updated");
            eq(send("GET", "/api/profiles/1", null, null).statusCode(), 200);
            eq(send("DELETE", "/api/profiles/2", null, null).statusCode(), 200);
            eq(send("GET", "/api/profiles/2", null, null).statusCode(), 404);
            eq(send("DELETE", "/api/profiles/2", null, null).statusCode(), 404);
            eq(send("POST", "/api/profiles", params("Bad", "", "not-an-image"), null).statusCode(), 400);
            eq(send("POST", "/api/profiles", params("Forbidden", "", ""), "https://evil.example").statusCode(), 403);
            eq(send("GET", "/no-such.js", null, null).statusCode(), 404);
            System.out.println("PASS: HTTP CRUD, multiple profiles, image BLOB transport, validation, CSRF rejection, and original UI assets.");
            System.out.println("NOTE: JDBC database connectivity requires Xerial SQLite driver; test used MemoryProfiles.");
        } finally { service.stop(); }
    }
}
