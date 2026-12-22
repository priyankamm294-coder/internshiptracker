
package backend.entity;

import jakarta.persistence.*;


@Entity

public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String usn;
    private String email;
    private String password;
    private String branch;
    private Integer semester;

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getUsn() { return usn; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public String getBranch() { return branch; }
    public Integer getSemester() { return semester; }

    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setUsn(String usn) { this.usn = usn; }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
    public void setBranch(String branch) { this.branch = branch; }
    public void setSemester(Integer semester) { this.semester = semester; }
}
