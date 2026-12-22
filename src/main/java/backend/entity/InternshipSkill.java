
package backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "internship_skills")
@Getter
@Setter
@NoArgsConstructor
public class InternshipSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "internship_id")
    private Long internshipId;

    @Column(name = "skill_name")
    private String skillName;
}
