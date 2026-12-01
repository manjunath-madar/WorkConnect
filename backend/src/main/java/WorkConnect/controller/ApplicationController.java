package WorkConnect.controller;

import WorkConnect.entity.Application;
import WorkConnect.service.ApplicationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "*")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    // Worker applies for a job
    @PostMapping("/apply")
    public Application applyForJob(@RequestBody Application application) {

        return applicationService.applyForJob(application);
    }

    // Employer views applications for a job
    @GetMapping("/job/{jobId}")
    public List<Application> getJobApplications(@PathVariable Long jobId) {

        return applicationService.getJobApplications(jobId);
    }

    // Worker views their applications
    @GetMapping("/worker/{email}")
    public List<Application> getWorkerApplications(@PathVariable String email) {

        return applicationService.getWorkerApplications(email);
    }

    // Employer accepts or rejects an application
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateApplicationStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        try {
            String status = request.get("status");

            Application application =
                    applicationService.updateApplicationStatus(id, status);

            return ResponseEntity.ok(application);

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}