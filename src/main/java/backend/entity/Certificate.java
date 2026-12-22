package backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "certificate")
@Getter
@Setter
@NoArgsConstructor
public class Certificate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String certificateName;

    @Column(length = 255)
    private String fileName;

    @Column(length = 1000)
    private String filePath;

    @Column(columnDefinition = "LONGTEXT")
    private String extractedText;

    @Column(nullable = false)
    private Long studentId;

    @Column(length = 150)
    private String certificateId;

    @Column(length = 200)
    private String issuerName;

    @Column(length = 1000)
    private String verificationUrl;

    @Column(length = 40)
    private String verificationStatus = "PENDING_REVIEW";

    @Column(length = 1000)
    private String verificationMessage = "Awaiting confirmation from the issuing organisation.";

    private LocalDateTime verifiedAt;
}
