package backend.controller;

import backend.entity.LearningGoal;
import backend.repository.LearningGoalRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/roadmap-goals")
@CrossOrigin(origins = "http://localhost:5173")
public class LearningGoalController {

    private static final Set<String> STATUSES =
            Set.of("Not Started", "In Progress", "Completed");

    private final LearningGoalRepository repository;

    public LearningGoalController(LearningGoalRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/{studentId}")
    public List<LearningGoal> getGoals(@PathVariable Long studentId) {
        return repository.findByStudentIdOrderByDeadlineAsc(studentId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LearningGoal addGoal(@RequestBody LearningGoal goal) {
        validate(goal);
        return repository.save(goal);
    }

    @PutMapping("/{id}")
    public LearningGoal updateGoal(
            @PathVariable Long id,
            @RequestParam Long studentId,
            @RequestBody LearningGoal updatedGoal) {
        validate(updatedGoal);
        LearningGoal goal = findOwnedGoal(id, studentId);
        goal.setTitle(updatedGoal.getTitle().trim());
        goal.setResourceUrl(cleanUrl(updatedGoal.getResourceUrl()));
        goal.setDeadline(updatedGoal.getDeadline());
        goal.setStatus(updatedGoal.getStatus());
        return repository.save(goal);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteGoal(@PathVariable Long id, @RequestParam Long studentId) {
        repository.delete(findOwnedGoal(id, studentId));
    }

    private LearningGoal findOwnedGoal(Long id, Long studentId) {
        LearningGoal goal = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!studentId.equals(goal.getStudentId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return goal;
    }

    private void validate(LearningGoal goal) {
        if (goal.getStudentId() == null || goal.getTitle() == null || goal.getTitle().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Student and goal title are required.");
        }
        if (goal.getStatus() == null || !STATUSES.contains(goal.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid learning goal status.");
        }
        if (goal.getResourceUrl() != null && !goal.getResourceUrl().isBlank()
                && !goal.getResourceUrl().trim().matches("(?i)^https?://.+")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Resource URL must use HTTP or HTTPS.");
        }
    }

    private String cleanUrl(String url) {
        return url == null || url.isBlank() ? null : url.trim();
    }
}
