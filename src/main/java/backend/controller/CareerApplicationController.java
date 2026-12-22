package backend.controller;

import backend.entity.CareerApplication;
import backend.repository.CareerApplicationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "http://localhost:5173")
public class CareerApplicationController {

    private static final Set<String> STATUSES =
            Set.of("Applied", "Under Review", "Interview", "Selected", "Rejected");

    private final CareerApplicationRepository repository;

    public CareerApplicationController(CareerApplicationRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/{studentId}")
    public List<CareerApplication> getApplications(@PathVariable Long studentId) {
        return repository.findByStudentIdOrderByApplicationDateDesc(studentId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CareerApplication addApplication(@RequestBody CareerApplication application) {
        validate(application);
        return repository.save(application);
    }

    @PutMapping("/{id}")
    public CareerApplication updateApplication(
            @PathVariable Long id,
            @RequestParam Long studentId,
            @RequestBody CareerApplication updatedApplication) {
        validate(updatedApplication);
        CareerApplication application = findOwnedApplication(id, studentId);
        application.setCompanyName(updatedApplication.getCompanyName().trim());
        application.setJobRole(updatedApplication.getJobRole().trim());
        application.setApplicationDate(updatedApplication.getApplicationDate());
        application.setStatus(updatedApplication.getStatus());
        return repository.save(application);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteApplication(@PathVariable Long id, @RequestParam Long studentId) {
        repository.delete(findOwnedApplication(id, studentId));
    }

    private CareerApplication findOwnedApplication(Long id, Long studentId) {
        CareerApplication application = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!studentId.equals(application.getStudentId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return application;
    }

    private void validate(CareerApplication application) {
        if (application.getStudentId() == null
                || application.getCompanyName() == null || application.getCompanyName().isBlank()
                || application.getJobRole() == null || application.getJobRole().isBlank()
                || application.getApplicationDate() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Student, company, job role, and application date are required.");
        }
        if (application.getStatus() == null || !STATUSES.contains(application.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid application status.");
        }
    }
}
