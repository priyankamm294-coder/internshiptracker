
package backend.controller;

import backend.entity.Project;
import backend.repository.ProjectRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectController {

    private final ProjectRepository projectRepository;

    public ProjectController(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    // Add project
    @PostMapping("/add")
    public Project addProject(@RequestBody Project project) {
        return projectRepository.save(project);
    }

    // Get projects by student ID
    @GetMapping("/{studentId}")
    public List<Project> getProjects(@PathVariable Long studentId) {
        return projectRepository.findByStudentId(studentId);
    }

    // Update project
    @PutMapping("/{id}")
    public Project updateProject(
            @PathVariable Long id,
            @RequestBody Project updatedProject) {

        return projectRepository.findById(id).map(project -> {

            project.setProjectName(updatedProject.getProjectName());
            project.setDescription(updatedProject.getDescription());
            project.setTechnology(updatedProject.getTechnology());
            project.setProjectLink(updatedProject.getProjectLink());

            return projectRepository.save(project);

        }).orElse(null);
    }

    // Delete project
    @DeleteMapping("/{id}")
    public String deleteProject(@PathVariable Long id) {
        projectRepository.deleteById(id);
        return "Project Deleted";
    }
}
