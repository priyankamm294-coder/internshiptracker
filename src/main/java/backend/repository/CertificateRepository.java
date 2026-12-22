package backend.repository;

import backend.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CertificateRepository
        extends JpaRepository<Certificate, Long> {

    List<Certificate> findByStudentId(Long studentId);

    List<Certificate> findByVerificationStatus(String verificationStatus);

    boolean existsByStudentIdAndCertificateId(
            Long studentId,
            String certificateId
    );
}