
package backend.controller;

import backend.entity.SavedInternship;
import backend.repository.SavedInternshipRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/saved-internships")
@CrossOrigin(origins = "http://localhost:5173")
public class SavedInternshipController {

    private final SavedInternshipRepository repository;

    public SavedInternshipController(
            SavedInternshipRepository repository) {
        this.repository = repository;
    }

    // Save an internship
    @PostMapping
    public SavedInternship saveInternship(
            @RequestParam Long studentId,
            @RequestParam Long internshipId) {

        return repository
                .findByStudentIdAndInternshipId(studentId, internshipId)
                .orElseGet(() -> {
                    SavedInternship saved = new SavedInternship();

                    saved.setStudentId(studentId);
                    saved.setInternshipId(internshipId);

                    return repository.save(saved);
                });
    }

    // Get all saved internships of a student
    @GetMapping("/{studentId}")
    public List<SavedInternship> getSavedInternships(
            @PathVariable Long studentId) {

        return repository.findByStudentId(studentId);
    }

    // Remove a saved internship
    @DeleteMapping("/{id}")
    public void removeSavedInternship(@PathVariable Long id) {
        repository.deleteById(id);
    }
}
