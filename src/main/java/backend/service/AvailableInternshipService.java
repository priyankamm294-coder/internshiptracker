package backend.service;

import backend.entity.AvailableInternship;
import backend.repository.AvailableInternshipRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AvailableInternshipService {

    private final AvailableInternshipRepository repository;

    public AvailableInternshipService(AvailableInternshipRepository repository) {
        this.repository = repository;
    }

    // Add a new internship
    public AvailableInternship addInternship(AvailableInternship internship) {
        return repository.save(internship);
    }

    // Get all available internships
    public List<AvailableInternship> getAllInternships() {
        return repository.findAll();
    }

    // Get internship by ID
    public Optional<AvailableInternship> getInternshipById(Long id) {
        return repository.findById(id);
    }

    // Delete an internship
    public void deleteInternship(Long id) {
        repository.deleteById(id);
    }
}
