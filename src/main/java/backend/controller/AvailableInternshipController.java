
package backend.controller;

import backend.entity.AvailableInternship;
import backend.service.AvailableInternshipService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import backend.entity.InternshipSkill;
import backend.repository.InternshipSkillRepository;
@RestController
@RequestMapping("/api/available-internships")
@CrossOrigin(origins = "http://localhost:5173")
public class AvailableInternshipController {

    private final AvailableInternshipService service;
private final InternshipSkillRepository skillRepository;
   public AvailableInternshipController(
        AvailableInternshipService service,
        InternshipSkillRepository skillRepository) {
    this.service = service;
    this.skillRepository = skillRepository;
}
    // Get all available internships
    @GetMapping
    public List<AvailableInternship> getAllInternships() {
        return service.getAllInternships();
    }

    // Get internship by ID
    @GetMapping("/{id}")
    public AvailableInternship getInternshipById(@PathVariable Long id) {
        return service.getInternshipById(id)
                .orElseThrow(() ->
                        new RuntimeException("Internship not found"));
    }

    // Add a new internship
    @PostMapping
    public AvailableInternship addInternship(
            @RequestBody AvailableInternship internship) {
        return service.addInternship(internship);
    }

    // Delete an internship
    @DeleteMapping("/{id}")
    public void deleteInternship(@PathVariable Long id) {
        service.deleteInternship(id);
    }
    // Get required skills for an internship
@GetMapping("/{id}/skills")
public List<InternshipSkill> getInternshipSkills(
        @PathVariable Long id) {
    return skillRepository.findByInternshipId(id);
}
}
