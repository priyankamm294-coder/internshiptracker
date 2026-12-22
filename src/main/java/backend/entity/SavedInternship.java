
package backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "saved_internships")
@Getter
@Setter
@NoArgsConstructor
public class SavedInternship {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "internship_id", nullable = false)
    private Long internshipId;

    @Column(name = "saved_date")
    private LocalDateTime savedDate;

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public void setInternshipId(Long internshipId) {
        this.internshipId = internshipId;
    }

    @PrePersist
    public void setSavedDate() {
        if (savedDate == null) {
            savedDate = LocalDateTime.now();
        }
    }
}
