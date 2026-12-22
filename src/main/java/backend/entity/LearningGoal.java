package backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "learning_goals")
public class LearningGoal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String resourceUrl;
    private LocalDate deadline;
    private String status;
    private Long studentId;

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getResourceUrl() { return resourceUrl; }
    public LocalDate getDeadline() { return deadline; }
    public String getStatus() { return status; }
    public Long getStudentId() { return studentId; }

    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setResourceUrl(String resourceUrl) { this.resourceUrl = resourceUrl; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }
    public void setStatus(String status) { this.status = status; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
}
