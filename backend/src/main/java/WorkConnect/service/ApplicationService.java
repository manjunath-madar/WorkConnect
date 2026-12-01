package WorkConnect.service;

import WorkConnect.entity.Application;
import WorkConnect.repository.ApplicationRepository;
import WorkConnect.repository.JobRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JobRepository jobRepository;

    // Worker applies for a job
    public Application applyForJob(Application application) {

        if (!jobRepository.existsById(application.getJobId())) {
            throw new IllegalArgumentException("Job not found");
        }

        application.setStatus("Pending");

        return applicationRepository.save(application);
    }

    // Employer views applications for a job
    public List<Application> getJobApplications(Long jobId) {

        return applicationRepository.findByJobId(jobId);
    }

    // Worker views their applications
    public List<Application> getWorkerApplications(String workerEmail) {

        return applicationRepository.findByWorkerEmail(workerEmail);
    }

    // Employer accepts or rejects an application
    public Application updateApplicationStatus(Long applicationId, String status) {

        Application application = applicationRepository.findById(applicationId).orElse(null);

        if (application == null) {
            throw new IllegalArgumentException("Application not found");
        }

        if (!"Accepted".equals(status) && !"Rejected".equals(status)) {
            throw new IllegalArgumentException("Invalid application status");
        }

        application.setStatus(status);

        return applicationRepository.save(application);
    }
}