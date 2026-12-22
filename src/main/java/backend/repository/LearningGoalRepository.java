package backend.repository;

import backend.entity.LearningGoal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LearningGoalRepository extends JpaRepository<LearningGoal, Long> {
    List<LearningGoal> findByStudentIdOrderByDeadlineAsc(Long studentId);
}
