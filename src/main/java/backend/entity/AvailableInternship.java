package backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "available_internships")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AvailableInternship {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String companyName;

    private String role;

    private String description;

    private String eligibility;

    private String location;

    private String duration;

    private LocalDate deadline;

    private String applicationLink;
}
