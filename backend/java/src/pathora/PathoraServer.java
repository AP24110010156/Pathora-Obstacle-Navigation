package pathora;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;

/**
 * Java HTTP server for the original PATHORA web UI and SQLite-backed profiles.
 * Runs ONLY on loopback: accessible on the student's computer, not the public network.
 */
public final class PathoraServer {
    private final HttpServer server;
    private final ExecutorService executor;
    private final ProfileRepository database;
    private final Path webDir;

    public PathoraServer(ProfileRepository repository, Path webDir, int port) throws IOException {
        database = Objects.requireNonNull(repository);
        this.webDir = webDir.toAbsolutePath().normalize();
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 0);
        executor = Executors.newFixedThreadPool(6);
        server.setExecutor(executor);
        server.createContext("/api/health", PathoraServer::health);
        server.createContext("/api/profiles", this::profiles);
        server.createContext("/api/pathfinding", this::pathfinding);
        server.createContext("/", this::staticFile);
    }

    public void start() { server.start(); }
    public void stop() { server.stop(0); executor.shutdownNow(); }

    private static void health(HttpExchange x) throws IOException {
        if (!x.getRequestMethod().equals("GET")) { send(x, 405, "{\"error\":\"Method not allowed\"}"); return; }
        send(x, 200, "{\"service\":\"PATHORA Java JDBC\",\"database\":\"sqlite\",\"status\":\"ok\"}");
    }

    /** React posts a rectangular obstacle grid; Java executes both searches. */
    private void pathfinding(HttpExchange x) throws IOException {
        if (!x.getRequestMethod().equals("POST")) {
            send(x, 405, "{\"error\":\"Use POST for pathfinding\"}");
            return;
        }
        String origin = x.getRequestHeaders().getFirst("Origin");
        if (origin != null && !origin.matches("https?://(?:127\\.0\\.0\\.1|localhost):(?:8765|5173)")) {
            send(x, 403, "{\"error\":\"Not a trusted local origin\"}");
            return;
        }
        try {
            Map<String, String> input = readForm(x);
            String encoded = input.getOrDefault("grid", "");
            if (encoded.isBlank() || encoded.length() > 100_000) {
                throw new IllegalArgumentException("Missing or oversized grid");
            }
            String[] lines = encoded.split("/", -1);
            if (lines.length == 0 || lines.length > 250 || lines[0].length() < 1 || lines[0].length() > 250)
                throw new IllegalArgumentException("Grid dimensions must be between 1 and 250");
            int rows = lines.length, cols = lines[0].length();
            int[][] grid = new int[rows][cols];
            for (int r = 0; r < rows; r++) {
                if (lines[r].length() != cols) throw new IllegalArgumentException("Grid must be rectangular");
                for (int c = 0; c < cols; c++) {
                    char value = lines[r].charAt(c);
                    if (value != '0' && value != '1') throw new IllegalArgumentException("Grid cells must be 0 or 1");
                    grid[r][c] = value - '0';
                }
            }
            Pathfinding.Point start = new Pathfinding.Point(
                Integer.parseInt(input.getOrDefault("startRow", "-1")),
                Integer.parseInt(input.getOrDefault("startCol", "-1")));
            Pathfinding.Point goal = new Pathfinding.Point(
                Integer.parseInt(input.getOrDefault("goalRow", "-1")),
                Integer.parseInt(input.getOrDefault("goalCol", "-1")));
            String route = x.getRequestURI().getPath();
            String json = switch (route) {
                case "/api/pathfinding/astar" -> Pathfinding.astar(grid, start, goal).toJson();
                case "/api/pathfinding/lee" -> Pathfinding.lee(grid, start, goal).toJson();
                case "/api/pathfinding/benchmark" -> Pathfinding.benchmark(grid, start, goal);
                default -> null;
            };
            if (json == null) send(x, 404, "{\"error\":\"Unknown algorithm\"}");
            else send(x, 200, json);
        } catch (IllegalArgumentException e) {
            send(x, 400, "{\"error\":" + quote(e.getMessage()) + "}");
        } catch (Exception e) {
            e.printStackTrace(System.err);
            send(x, 500, "{\"error\":\"Java algorithm execution failed\"}");
        }
    }

    private void profiles(HttpExchange x) throws IOException {
        try {
            String method = x.getRequestMethod();
            if (!method.equals("GET")) {
                String origin = x.getRequestHeaders().getFirst("Origin");
                if (origin != null && !origin.matches("https?://(?:127\\.0\\.0\\.1|localhost):(?:8765|5173)")) {
                    send(x, 403, "{\"error\":\"Not a trusted local origin\"}");
                    return;
                }
            }
            String fullPath = x.getRequestURI().getPath();
            String path = fullPath.substring("/api/profiles".length());
            if (path.isEmpty() || path.equals("/")) {
                if (method.equals("GET")) {
                    List<Profile> profiles = database.list();
                    StringJoiner join = new StringJoiner(",", "[", "]");
                    for (Profile p : profiles) join.add(jsonProfile(p));
                    send(x, 200, join.toString());
                } else if (method.equals("POST")) {
                    Map<String, String> form = readForm(x);
                    Upload u = validate(form);
                    send(x, 201, jsonProfile(database.create(u.name, u.phone, u.email, u.picture, u.mime)));
                } else send(x, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }
            if (!path.matches("/[1-9][0-9]*")) { send(x, 404, "{\"error\":\"Not found\"}"); return; }
            long id;
            try { id = Long.parseLong(path.substring(1)); }
            catch (NumberFormatException e) { send(x, 400, "{\"error\":\"Invalid ID\"}"); return; }
            if (method.equals("GET")) {
                Optional<Profile> p = database.get(id);
                if (p.isPresent()) send(x, 200, jsonProfile(p.get()));
                else send(x, 404, "{\"error\":\"Profile not found\"}");
            } else if (method.equals("PUT")) {
                Upload u = validate(readForm(x));
                Optional<Profile> p = database.update(id, u.name, u.phone, u.email, u.picture, u.mime);
                if (p.isPresent()) send(x, 200, jsonProfile(p.get()));
                else send(x, 404, "{\"error\":\"Profile not found\"}");
            } else if (method.equals("DELETE")) {
                if (database.delete(id)) send(x, 200, "{\"deleted\":true}");
                else send(x, 404, "{\"error\":\"Profile not found\"}");
            } else send(x, 405, "{\"error\":\"Method not allowed\"}");
        } catch (IllegalArgumentException e) {
            send(x, 400, "{\"error\":" + quote(e.getMessage()) + "}");
        } catch (Exception e) {
            e.printStackTrace(System.err);
            send(x, 500, "{\"error\":\"Database operation failed. Check Java console.\"}");
        }
    }

    private static Map<String, String> readForm(HttpExchange x) throws IOException {
        String type = x.getRequestHeaders().getFirst("Content-Type");
        if (type == null || !type.toLowerCase(Locale.ROOT).startsWith("application/x-www-form-urlencoded"))
            throw new IllegalArgumentException("Expected form-encoded profile data");
        try (InputStream input = x.getRequestBody()) {
            byte[] bytes = input.readNBytes(600_001);
            if (bytes.length > 600_000) throw new IllegalArgumentException("Profile exceeds maximum upload size");
            Map<String, String> map = new HashMap<>(); // Java Collections: HashMap
            for (String part : new String(bytes, StandardCharsets.UTF_8).split("&")) {
                if (part.isEmpty()) continue;
                String[] kv = part.split("=", 2);
                map.put(URLDecoder.decode(kv[0], StandardCharsets.UTF_8),
                        URLDecoder.decode(kv.length == 2 ? kv[1] : "", StandardCharsets.UTF_8));
            }
            return map;
        }
    }

    private record Upload(String name, String phone, String email, byte[] picture, String mime) {}

    private static Upload validate(Map<String, String> f) {
        String name = f.getOrDefault("fullName", "").trim();
        String phone = f.getOrDefault("phone", "").trim();
        String email = f.getOrDefault("email", "").trim();
        if (name.isEmpty() || name.length() > 100) throw new IllegalArgumentException("Name must contain 1–100 characters");
        if (phone.length() > 40) throw new IllegalArgumentException("Phone number is too long");
        if (email.length() > 150 || (!email.isEmpty() && (!email.contains("@") || email.startsWith("@"))))
            throw new IllegalArgumentException("Enter a valid email address");
        String image = f.getOrDefault("avatar", "");
        if (image.isBlank()) return new Upload(name, phone, email, null, null);
        if (!image.startsWith("data:image/")) throw new IllegalArgumentException("Invalid image format");
        int comma = image.indexOf(",");
        if (comma < 0) throw new IllegalArgumentException("Invalid image upload");
        String header = image.substring(0, comma);
        if (!header.endsWith(";base64") || header.length() <= "data:;base64".length())
            throw new IllegalArgumentException("Invalid image upload");
        String mime = header.substring("data:".length(), header.length() - ";base64".length());
        if (!Set.of("image/png", "image/jpeg", "image/webp").contains(mime))
            throw new IllegalArgumentException("Use PNG, JPG or WEBP for the profile photo");
        byte[] picture;
        try { picture = Base64.getDecoder().decode(image.substring(comma + 1)); }
        catch (IllegalArgumentException e) { throw new IllegalArgumentException("Profile picture is corrupted"); }
        if (picture.length > 350_000) throw new IllegalArgumentException("Profile picture must be below 350 KB");
        // Reject a forged data URL that claims JPEG or PNG with incompatible file bytes.
        if (mime.equals("image/jpeg") && !(picture.length >= 3 && (picture[0] & 255) == 255 && (picture[1] & 255) == 216))
            throw new IllegalArgumentException("Invalid JPEG picture");
        if (mime.equals("image/png") && !(picture.length >= 8 && (picture[0] & 255) == 137 && picture[1] == 80))
            throw new IllegalArgumentException("Invalid PNG picture");
        if (mime.equals("image/webp") && !(picture.length >= 12 && picture[0] == 'R' && picture[1] == 'I' && picture[8] == 'W'))
            throw new IllegalArgumentException("Invalid WEBP picture");
        return new Upload(name, phone, email, picture, mime);
    }

    private static String jsonProfile(Profile p) {
        String avatar = p.avatar() == null ? "" : "data:" + p.avatarMime() + ";base64," + Base64.getEncoder().encodeToString(p.avatar());
        return "{\"id\":" + p.id() + ",\"fullName\":" + quote(p.fullName()) +
                ",\"phone\":" + quote(p.phone()) + ",\"email\":" + quote(p.email()) +
                ",\"avatar\":" + quote(avatar) + ",\"createdAt\":" + quote(p.createdAt()) +
                ",\"updatedAt\":" + quote(p.updatedAt()) + "}";
    }

    private static String quote(String input) {
        if (input == null) return "null";
        StringBuilder s = new StringBuilder("\"");
        for (char ch : input.toCharArray()) {
            switch (ch) {
                case '"' -> s.append("\\\"");
                case '\\' -> s.append("\\\\");
                case '\n' -> s.append("\\n");
                case '\r' -> s.append("\\r");
                case '\t' -> s.append("\\t");
                default -> { if (ch < 32) s.append(String.format("\\u%04x", (int) ch)); else s.append(ch); }
            }
        }
        return s.append('"').toString();
    }

    private static void send(HttpExchange x, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        x.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        x.getResponseHeaders().set("Cache-Control", "no-store");
        x.getResponseHeaders().set("X-Content-Type-Options", "nosniff");
        x.sendResponseHeaders(status, bytes.length);
        try (OutputStream out = x.getResponseBody()) { out.write(bytes); }
    }

    private void staticFile(HttpExchange x) throws IOException {
        if (!x.getRequestMethod().equals("GET")) { send(x, 405, "{\"error\":\"Method not allowed\"}"); return; }
        String request = x.getRequestURI().getPath();
        Path file = webDir.resolve(request.startsWith("/") ? request.substring(1) : request).normalize();
        if (request.equals("/")) file = webDir.resolve("index.html");
        if (!file.startsWith(webDir) || !Files.isRegularFile(file)) {
            // React single-page routing: fallback only for paths without file extension.
            if (request.contains(".")) { send(x, 404, "{\"error\":\"Not found\"}"); return; }
            file = webDir.resolve("index.html");
        }
        if (!Files.isRegularFile(file)) { send(x, 404, "{\"error\":\"Web files missing\"}"); return; }
        String mime = Files.probeContentType(file);
        if (mime == null) {
            String path = file.toString();
            mime = path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" : "application/octet-stream";
        }
        if (file.toString().endsWith(".js")) mime = "text/javascript";
        byte[] bytes = Files.readAllBytes(file);
        x.getResponseHeaders().set("Content-Type", mime + (mime.startsWith("text/") ? "; charset=utf-8" : ""));
        x.getResponseHeaders().set("Cache-Control", "no-cache");
        x.getResponseHeaders().set("X-Content-Type-Options", "nosniff");
        x.sendResponseHeaders(200, bytes.length);
        try (OutputStream out = x.getResponseBody()) { out.write(bytes); }
    }

    public static void main(String[] args) throws Exception {
        Path project = Path.of("").toAbsolutePath();
        Path databaseFile = project.resolve("database/data/profiles.db");
        ProfileRepository repo;
        String mysqlUrl = System.getenv("PATHORA_MYSQL_URL");
        try {
            if (mysqlUrl != null && !mysqlUrl.isBlank()) {
                repo = new MysqlProfileRepository(mysqlUrl,
                        System.getenv().getOrDefault("PATHORA_MYSQL_USER", "root"),
                        System.getenv().getOrDefault("PATHORA_MYSQL_PASSWORD", ""));
            } else {
                repo = new SqliteProfileRepository(databaseFile);
            }
        } catch (ClassNotFoundException | NoClassDefFoundError e) {
            System.err.println("JDBC driver missing. Run setup-jdbc.bat or setup-mysql-jdbc.bat as appropriate.");
            throw e;
        }
        int port = args.length > 0 ? Integer.parseInt(args[0]) : 8765;
        Path web = project.resolve("frontend/dist");
        PathoraServer service = new PathoraServer(repo, web, port);
        service.start();
        System.out.println("PATHORA is running at http://127.0.0.1:" + port);
        System.out.println(mysqlUrl != null && !mysqlUrl.isBlank() ? "MySQL JDBC enabled" : "SQLite database: " + databaseFile);
        System.out.println("Press Ctrl+C to stop. Profile data survives page refreshes.");
        Runtime.getRuntime().addShutdownHook(new Thread(service::stop));
    }
}
