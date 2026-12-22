
package backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Internship {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String companyName;

    private String role;

    private Integer duration;

    private Long studentId;

    // Getters
    public Long getId() {
        return id;
    }

    public String getCompanyName() {
        return companyName;
    }

    public String getRole() {
        return role;
    }

    public Integer getDuration() {
        return duration;
    }

    public Long getStudentId() {
        return studentId;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public void setDuration(Integer duration) {
        this.duration = duration;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }
}
