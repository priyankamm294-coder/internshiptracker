
package backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String projectName;

    private String description;

    private String technology;

    private String projectLink;

    private Long studentId;

    // Getters
    public Long getId() {
        return id;
    }

    public String getProjectName() {
        return projectName;
    }

    public String getDescription() {
        return description;
    }

    public String getTechnology() {
        return technology;
    }

    public String getProjectLink() {
        return projectLink;
    }

    public Long getStudentId() {
        return studentId;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setTechnology(String technology) {
        this.technology = technology;
    }

    public void setProjectLink(String projectLink) {
        this.projectLink = projectLink;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }
}
