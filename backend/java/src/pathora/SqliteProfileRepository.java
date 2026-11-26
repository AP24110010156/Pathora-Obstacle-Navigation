package pathora;

import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.*;
import java.util.*;

/** JDBC CRUD, prepared SQL, BLOB picture storage, durable local SQLite file. */
public final class SqliteProfileRepository implements ProfileRepository {
    private final String url;

    public SqliteProfileRepository(Path databaseFile) throws Exception {
        Class.forName("org.sqlite.JDBC");
        Path path = databaseFile.toAbsolutePath().normalize();
        Files.createDirectories(path.getParent());
        url = "jdbc:sqlite:" + path;
        try (Connection conn = connect(); Statement stmt = conn.createStatement()) {
            stmt.executeUpdate("""
                CREATE TABLE IF NOT EXISTS profiles (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    full_name TEXT NOT NULL,
                    phone TEXT NOT NULL DEFAULT '',
                    email TEXT NOT NULL DEFAULT '',
                    avatar BLOB,
                    avatar_mime TEXT,
                    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
                    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
                )
                """);
        }
    }

    private Connection connect() throws SQLException {
        Connection conn = DriverManager.getConnection(url);
        try (Statement stmt = conn.createStatement()) {
            stmt.execute("PRAGMA busy_timeout = 5000");
        }
        return conn;
    }

    private static Profile read(ResultSet r) throws SQLException {
        return new Profile(r.getLong("id"), r.getString("full_name"), r.getString("phone"),
                r.getString("email"), r.getBytes("avatar"), r.getString("avatar_mime"),
                r.getString("created_at"), r.getString("updated_at"));
    }

    @Override public List<Profile> list() throws SQLException {
        List<Profile> profiles = new ArrayList<>(); // Java Collections: ArrayList
        try (Connection conn = connect(); PreparedStatement stmt = conn.prepareStatement(
                "SELECT * FROM profiles ORDER BY id DESC LIMIT 250"); ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) profiles.add(read(rs));
        }
        return profiles;
    }

    @Override public Optional<Profile> get(long id) throws SQLException {
        try (Connection conn = connect(); PreparedStatement stmt = conn.prepareStatement(
                "SELECT * FROM profiles WHERE id = ?")) {
            stmt.setLong(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next() ? Optional.of(read(rs)) : Optional.empty();
            }
        }
    }

    @Override public Profile create(String name, String phone, String email, byte[] avatar, String mime) throws SQLException {
        long id;
        try (Connection conn = connect(); PreparedStatement stmt = conn.prepareStatement(
                "INSERT INTO profiles (full_name, phone, email, avatar, avatar_mime) VALUES (?, ?, ?, ?, ?)")) {
            bind(stmt, name, phone, email, avatar, mime);
            stmt.executeUpdate();
            try (Statement query = conn.createStatement(); ResultSet rs = query.executeQuery("SELECT last_insert_rowid()")) {
                if (!rs.next()) throw new SQLException("Could not get new profile ID");
                id = rs.getLong(1);
            }
        }
        return get(id).orElseThrow(() -> new SQLException("Created profile missing"));
    }

    @Override public Optional<Profile> update(long id, String name, String phone, String email, byte[] avatar, String mime) throws SQLException {
        try (Connection conn = connect(); PreparedStatement stmt = conn.prepareStatement("""
                UPDATE profiles SET full_name = ?, phone = ?, email = ?, avatar = ?, avatar_mime = ?,
                updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?
                """)) {
            bind(stmt, name, phone, email, avatar, mime);
            stmt.setLong(6, id);
            if (stmt.executeUpdate() == 0) return Optional.empty();
        }
        return get(id);
    }

    private static void bind(PreparedStatement stmt, String name, String phone, String email, byte[] avatar, String mime) throws SQLException {
        stmt.setString(1, name);
        stmt.setString(2, phone);
        stmt.setString(3, email);
        if (avatar == null) stmt.setNull(4, Types.BLOB);
        else stmt.setBytes(4, avatar);
        if (mime == null) stmt.setNull(5, Types.VARCHAR);
        else stmt.setString(5, mime);
    }

    @Override public boolean delete(long id) throws SQLException {
        try (Connection conn = connect(); PreparedStatement stmt = conn.prepareStatement("DELETE FROM profiles WHERE id = ?")) {
            stmt.setLong(1, id);
            return stmt.executeUpdate() > 0;
        }
    }
}
