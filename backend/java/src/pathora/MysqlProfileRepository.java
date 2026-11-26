package pathora;

import java.sql.*;
import java.util.*;

/** Optional MySQL JDBC backend. Connection settings supplied only through environment variables. */
public final class MysqlProfileRepository implements ProfileRepository {
    private final String url, user, password;
    public MysqlProfileRepository(String url, String user, String password) throws Exception {
        Class.forName("com.mysql.cj.jdbc.Driver");
        this.url = Objects.requireNonNull(url);
        this.user = Objects.requireNonNull(user);
        this.password = Objects.requireNonNull(password);
        try (Connection c = connect(); Statement s = c.createStatement()) {
            s.executeUpdate("""
               CREATE TABLE IF NOT EXISTS profiles (
                 id BIGINT AUTO_INCREMENT PRIMARY KEY,
                 full_name VARCHAR(100) NOT NULL,
                 phone VARCHAR(40) NOT NULL DEFAULT '',
                 email VARCHAR(150) NOT NULL DEFAULT '',
                 avatar MEDIUMBLOB,
                 avatar_mime VARCHAR(40),
                 created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3),
                 updated_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
               )
               """);
        }
    }
    private Connection connect() throws SQLException { return DriverManager.getConnection(url, user, password); }
    private static Profile read(ResultSet r) throws SQLException {
        return new Profile(r.getLong("id"),r.getString("full_name"),r.getString("phone"),r.getString("email"),r.getBytes("avatar"),r.getString("avatar_mime"),String.valueOf(r.getTimestamp("created_at")),String.valueOf(r.getTimestamp("updated_at")));
    }
    @Override public List<Profile> list() throws SQLException {
        List<Profile> out = new ArrayList<>();
        try(Connection c=connect();PreparedStatement p=c.prepareStatement("SELECT * FROM profiles ORDER BY id DESC LIMIT 250");ResultSet rs=p.executeQuery()){
            while(rs.next())out.add(read(rs));
        }
        return out;
    }
    @Override public Optional<Profile> get(long id) throws SQLException {
        try(Connection c=connect();PreparedStatement p=c.prepareStatement("SELECT * FROM profiles WHERE id=?")){
            p.setLong(1,id);try(ResultSet rs=p.executeQuery()){return rs.next()?Optional.of(read(rs)):Optional.empty();}
        }
    }
    private static void bind(PreparedStatement p,String n,String phone,String email,byte[] picture,String mime) throws SQLException {
        p.setString(1,n);p.setString(2,phone);p.setString(3,email);
        if(picture==null)p.setNull(4,Types.BLOB);else p.setBytes(4,picture);
        p.setString(5,mime);
    }
    @Override public Profile create(String n,String phone,String email,byte[] picture,String mime) throws SQLException {
        long id;
        try(Connection c=connect();PreparedStatement p=c.prepareStatement("INSERT INTO profiles (full_name,phone,email,avatar,avatar_mime) VALUES (?,?,?,?,?)",Statement.RETURN_GENERATED_KEYS)){
            bind(p,n,phone,email,picture,mime);p.executeUpdate();try(ResultSet rs=p.getGeneratedKeys()){if(!rs.next())throw new SQLException("Missing insert ID");id=rs.getLong(1);}
        }
        return get(id).orElseThrow();
    }
    @Override public Optional<Profile> update(long id,String n,String phone,String email,byte[] picture,String mime) throws SQLException {
        try(Connection c=connect();PreparedStatement p=c.prepareStatement("UPDATE profiles SET full_name=?,phone=?,email=?,avatar=?,avatar_mime=? WHERE id=?")){
            bind(p,n,phone,email,picture,mime);p.setLong(6,id);if(p.executeUpdate()==0)return Optional.empty();
        }
        return get(id);
    }
    @Override public boolean delete(long id) throws SQLException {
        try(Connection c=connect();PreparedStatement p=c.prepareStatement("DELETE FROM profiles WHERE id=?")){p.setLong(1,id);return p.executeUpdate()>0;}
    }
}
