package backend.repository;

import backend.entity.CareerApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CareerApplicationRepository extends JpaRepository<CareerApplication, Long> {
    List<CareerApplication> findByStudentIdOrderByApplicationDateDesc(Long studentId);
}
