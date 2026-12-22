
package backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;


@Entity

public class Skill {
public Skill() {
}
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String skillName;
    private String skillType;
    private Integer proficiency;
    private Long studentId;

    public Long getId() {
        return id;
    }

    public String getSkillName() {
        return skillName;
    }

    public String getSkillType() {
        return skillType;
    }

    public Integer getProficiency() {
        return proficiency;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setSkillName(String skillName) {
        this.skillName = skillName;
    }

    public void setSkillType(String skillType) {
        this.skillType = skillType;
    }

    public void setProficiency(Integer proficiency) {
        this.proficiency = proficiency;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }
}
