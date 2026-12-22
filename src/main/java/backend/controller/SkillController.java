
package backend.controller;

import backend.entity.Skill;
import backend.repository.SkillRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/skills")
@CrossOrigin(origins = "http://localhost:5173")
public class SkillController {

    private final SkillRepository skillRepository;

    public SkillController(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }

    // Add skill
    @PostMapping("/add")
    public Skill addSkill(@RequestBody Skill skill) {
        return skillRepository.save(skill);
    }

    // Get skills by student ID
    @GetMapping("/{studentId}")
    public List<Skill> getSkills(@PathVariable Long studentId) {
        return skillRepository.findByStudentId(studentId);
    }

    // Update skill
    @PutMapping("/{id}")
    public Skill updateSkill(
            @PathVariable Long id,
            @RequestBody Skill updatedSkill) {

        return skillRepository.findById(id).map(skill -> {

            skill.setSkillName(updatedSkill.getSkillName());
            skill.setSkillType(updatedSkill.getSkillType());
            skill.setProficiency(updatedSkill.getProficiency());

            return skillRepository.save(skill);

        }).orElse(null);
    }

    // Delete skill
    @DeleteMapping("/{id}")
    public String deleteSkill(@PathVariable Long id) {
        skillRepository.deleteById(id);
        return "Skill Deleted";
    }
}
