
package backend.repository;

import backend.entity.SavedInternship;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedInternshipRepository
        extends JpaRepository<SavedInternship, Long> {

    List<SavedInternship> findByStudentId(Long studentId);

    Optional<SavedInternship> findByStudentIdAndInternshipId(
            Long studentId, Long internshipId
    );
}
