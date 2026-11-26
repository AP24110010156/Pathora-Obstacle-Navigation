package pathora;

import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

/** Persistence contract; production implementation uses JDBC + SQLite. */
public interface ProfileRepository {
    List<Profile> list() throws SQLException;
    Optional<Profile> get(long id) throws SQLException;
    Profile create(String name, String phone, String email, byte[] avatar, String mime) throws SQLException;
    Optional<Profile> update(long id, String name, String phone, String email, byte[] avatar, String mime) throws SQLException;
    boolean delete(long id) throws SQLException;
}
