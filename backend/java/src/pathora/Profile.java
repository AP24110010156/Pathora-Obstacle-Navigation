package pathora;

/** A saved explorer profile; avatar data is binary in SQLite. */
public record Profile(long id, String fullName, String phone, String email,
                      byte[] avatar, String avatarMime, String createdAt, String updatedAt) {}
