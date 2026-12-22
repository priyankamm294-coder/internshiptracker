package backend.repository;

import backend.entity.AvailableInternship;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AvailableInternshipRepository
        extends JpaRepository<AvailableInternship, Long> {
}