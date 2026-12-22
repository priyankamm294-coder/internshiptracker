
package backend.controller;

import backend.entity.LoginRequest;
import backend.entity.Student;
import backend.repository.StudentRepository;

import org.springframework.web.bind.annotation.*;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;
import java.util.Map;
import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174"
})
public class StudentController {

    private final StudentRepository studentRepository;

    public StudentController(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    @GetMapping("/test")
    public String test() {
        return "Backend Working!";
    }

    // Register a new student
    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> registerStudent(
            @RequestBody Student student) {

        if (student.getEmail() == null || student.getEmail().isBlank()
                || !EMAIL_PATTERN.matcher(student.getEmail().trim()).matches()
                || student.getPassword() == null
                || student.getPassword().length() < 8) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Enter a valid email address and a password of at least 8 characters.")
            );
        }

        String email = student.getEmail().trim().toLowerCase(Locale.ROOT);

        if (studentRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("message", "Email already registered. Please login.")
            );
        }

        student.setEmail(email);
        student.setPassword(passwordEncoder.encode(student.getPassword()));

        Student savedStudent = studentRepository.save(student);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Registration successful",
                        "id", savedStudent.getId()
                )
        );
    }

    // Student login
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @RequestBody LoginRequest loginRequest) {

        if (loginRequest.getEmail() == null
                || loginRequest.getPassword() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("message", "Invalid email or password")
            );
        }

        Optional<Student> student =
                studentRepository.findByEmail(
                        loginRequest.getEmail().trim().toLowerCase(Locale.ROOT)
                );

        if (student.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("message", "Invalid email or password")
            );
        }

        Student existingStudent = student.get();
        String storedPassword = existingStudent.getPassword();

        boolean passwordMatches;

        if (storedPassword != null && storedPassword.startsWith("$2")) {
            passwordMatches = passwordEncoder.matches(
                    loginRequest.getPassword(), storedPassword
            );
        } else {
            passwordMatches = loginRequest.getPassword().equals(storedPassword);

            if (passwordMatches) {
                existingStudent.setPassword(
                        passwordEncoder.encode(loginRequest.getPassword())
                );
                studentRepository.save(existingStudent);
            }
        }

        if (passwordMatches) {
            return ResponseEntity.ok(
                    Map.of(
                            "message", "Login Successful",
                            "id", existingStudent.getId()
                    )
            );
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                Map.of("message", "Invalid email or password")
        );
    }

    // Get student profile
    @GetMapping("/{id}")
    public ResponseEntity<StudentProfile> getStudent(@PathVariable Long id) {
        return studentRepository.findById(id)
                .map(student -> ResponseEntity.ok(StudentProfile.from(student)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Update student profile
    @PutMapping("/{id}")
    public ResponseEntity<?> updateStudent(
            @PathVariable Long id,
            @RequestBody Student updatedStudent) {
        Optional<Student> existing = studentRepository.findById(id);
        if (existing.isEmpty()) return ResponseEntity.notFound().build();

        Student student = existing.get();
        if (updatedStudent.getEmail() == null || updatedStudent.getEmail().isBlank()
                || !EMAIL_PATTERN.matcher(updatedStudent.getEmail().trim()).matches()) {
            return ResponseEntity.badRequest().body(Map.of("message", "A valid email address is required."));
        }
        String email = updatedStudent.getEmail().trim().toLowerCase(Locale.ROOT);
        Optional<Student> emailOwner = studentRepository.findByEmail(email);
        if (emailOwner.isPresent() && !emailOwner.get().getId().equals(id)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "That email address is already registered."));
        }

        student.setName(updatedStudent.getName());
        student.setUsn(updatedStudent.getUsn());
        student.setEmail(email);
        student.setBranch(updatedStudent.getBranch());
        student.setSemester(updatedStudent.getSemester());
        // Password is deliberately not accepted through the profile-update endpoint.
        return ResponseEntity.ok(StudentProfile.from(studentRepository.save(student)));
    }

    public record StudentProfile(Long id, String name, String usn, String email,
                                 String branch, Integer semester) {
        static StudentProfile from(Student student) {
            return new StudentProfile(student.getId(), student.getName(), student.getUsn(),
                    student.getEmail(), student.getBranch(), student.getSemester());
        }
    }
}
