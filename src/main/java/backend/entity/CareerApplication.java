package backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "career_applications")
public class CareerApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String companyName;
    private String jobRole;
    private LocalDate applicationDate;
    private String status;
    private Long studentId;

    public Long getId() { return id; }
    public String getCompanyName() { return companyName; }
    public String getJobRole() { return jobRole; }
    public LocalDate getApplicationDate() { return applicationDate; }
    public String getStatus() { return status; }
    public Long getStudentId() { return studentId; }

    public void setId(Long id) { this.id = id; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public void setJobRole(String jobRole) { this.jobRole = jobRole; }
    public void setApplicationDate(LocalDate applicationDate) { this.applicationDate = applicationDate; }
    public void setStatus(String status) { this.status = status; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
}
