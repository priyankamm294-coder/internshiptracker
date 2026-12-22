package backend.controller;

import backend.entity.Certificate;
import backend.repository.CertificateRepository;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/certificates")
@CrossOrigin(origins = "*")
public class CertificateController {

    private static final long MAX_FILE_SIZE = 10L * 1024 * 1024;
    private static final Path UPLOAD_DIR = Paths.get("uploads", "certificates").toAbsolutePath().normalize();
    private final CertificateRepository certificateRepository;

    public CertificateController(CertificateRepository certificateRepository) {
        this.certificateRepository = certificateRepository;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadCertificate(
            @RequestParam("file") MultipartFile file,
            @RequestParam("certificateName") String certificateName,
            @RequestParam("studentId") Long studentId,
            @RequestParam(value = "certificateId", required = false) String certificateId,
            @RequestParam(value = "issuerName", required = false) String issuerName,
            @RequestParam(value = "verificationUrl", required = false) String verificationUrl) throws IOException {

        if (studentId == null || studentId <= 0) {
            return ResponseEntity.badRequest().body("A valid student ID is required.");
        }
        if (certificateName == null || certificateName.isBlank()) {
            return ResponseEntity.badRequest().body("Certificate name is required.");
        }
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("Please select a PDF file.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            return ResponseEntity.badRequest().body("PDF must be 10 MB or smaller.");
        }
        String originalName = file.getOriginalFilename();
        if (originalName == null || !originalName.toLowerCase().endsWith(".pdf")
                || file.getContentType() != null && !file.getContentType().equalsIgnoreCase("application/pdf")) {
            return ResponseEntity.badRequest().body("Only PDF files are allowed.");
        }
        if (!validHttpsUrl(verificationUrl)) {
            return ResponseEntity.badRequest().body("Verification URL must be a valid HTTPS URL.");
        }
        String normalizedCertificateId = clean(certificateId);
        if (normalizedCertificateId != null
                && certificateRepository.existsByStudentIdAndCertificateId(studentId, normalizedCertificateId)) {
            return ResponseEntity.status(409).body("This certificate ID is already saved in your account.");
        }
        // Do not trust the filename or browser-supplied MIME type alone.
        byte[] signature;
        try (var input = file.getInputStream()) {
            signature = input.readNBytes(5);
        }
        if (signature.length != 5 || signature[0] != '%' || signature[1] != 'P'
                || signature[2] != 'D' || signature[3] != 'F' || signature[4] != '-') {
            return ResponseEntity.badRequest().body("The uploaded file does not contain a valid PDF signature.");
        }

        Files.createDirectories(UPLOAD_DIR);
        Path filePath = UPLOAD_DIR.resolve(UUID.randomUUID() + ".pdf").normalize();
        if (!filePath.startsWith(UPLOAD_DIR)) {
            return ResponseEntity.badRequest().body("Invalid upload path.");
        }

        try {
            file.transferTo(filePath);
            String extractedText;
            try (var document = Loader.loadPDF(filePath.toFile())) {
                extractedText = new PDFTextStripper().getText(document);
            }

            Certificate certificate = new Certificate();
            certificate.setCertificateName(certificateName.trim());
            certificate.setFileName(originalName.replaceAll("[\\r\\n\\\\/\"]", "_"));
            certificate.setFilePath(filePath.toString());
            certificate.setExtractedText(extractedText);
            certificate.setStudentId(studentId);
            certificate.setCertificateId(normalizedCertificateId);
            certificate.setIssuerName(clean(issuerName));
            certificate.setVerificationUrl(clean(verificationUrl));
            certificate.setVerificationStatus("PENDING_REVIEW");
            certificate.setVerificationMessage("Details saved. Authenticity has not yet been confirmed by the issuer.");
            return ResponseEntity.ok(certificateRepository.save(certificate));
        } catch (Exception exception) {
            Files.deleteIfExists(filePath);
            if (exception instanceof IOException ioException) throw ioException;
            return ResponseEntity.badRequest().body("The uploaded file could not be read as a valid PDF.");
        }
    }

    @GetMapping("/{studentId}")
    public List<Certificate> getCertificates(@PathVariable Long studentId) {
        return certificateRepository.findByStudentId(studentId);
    }

    @PutMapping("/{id}/verification-details")
    public ResponseEntity<?> updateVerificationDetails(@PathVariable Long id,
            @RequestBody VerificationDetails details) {
        Certificate certificate = certificateRepository.findById(id).orElse(null);
        if (certificate == null) return ResponseEntity.notFound().build();
        if (!validHttpsUrl(details.verificationUrl())) {
            return ResponseEntity.badRequest().body("Verification URL must be a valid HTTPS URL.");
        }
        String normalizedId = clean(details.certificateId());
        if (normalizedId != null && certificateRepository.existsByStudentIdAndCertificateId(
                certificate.getStudentId(), normalizedId)
                && !normalizedId.equals(certificate.getCertificateId())) {
            return ResponseEntity.status(409).body("This certificate ID is already saved in your account.");
        }
        certificate.setCertificateId(normalizedId);
        certificate.setIssuerName(clean(details.issuerName()));
        certificate.setVerificationUrl(clean(details.verificationUrl()));
        certificate.setVerificationStatus("PENDING_REVIEW");
        certificate.setVerificationMessage("Details updated. Authenticity has not yet been confirmed by the issuer.");
        certificate.setVerifiedAt(null);
        return ResponseEntity.ok(certificateRepository.save(certificate));
    }

    @GetMapping(value = "/view/{id}", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<Resource> viewCertificate(@PathVariable Long id) {
        Certificate certificate = certificateRepository.findById(id).orElse(null);
        if (certificate == null || certificate.getFilePath() == null) return ResponseEntity.notFound().build();
        Path filePath = Paths.get(certificate.getFilePath()).toAbsolutePath().normalize();
        if (!filePath.startsWith(UPLOAD_DIR) || !Files.isRegularFile(filePath)) return ResponseEntity.notFound().build();
        String fileName = certificate.getFileName() == null ? "certificate.pdf" : certificate.getFileName();
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + fileName.replaceAll("[\\r\\n\\\"]", "_") + "\"")
                .body(new FileSystemResource(filePath));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCertificate(@PathVariable Long id) throws IOException {
        Certificate certificate = certificateRepository.findById(id).orElse(null);
        if (certificate == null) return ResponseEntity.notFound().build();
        if (certificate.getFilePath() != null) {
            Path filePath = Paths.get(certificate.getFilePath()).toAbsolutePath().normalize();
            if (filePath.startsWith(UPLOAD_DIR)) Files.deleteIfExists(filePath);
        }
        certificateRepository.delete(certificate);
        return ResponseEntity.ok("Certificate deleted successfully.");
    }

    private static String clean(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static boolean validHttpsUrl(String value) {
        if (value == null || value.isBlank()) return true;
        try {
            var uri = java.net.URI.create(value.trim());
            return "https".equalsIgnoreCase(uri.getScheme()) && uri.getHost() != null;
        } catch (IllegalArgumentException exception) {
            return false;
        }
    }

    public record VerificationDetails(String certificateId, String issuerName, String verificationUrl) { }
}
