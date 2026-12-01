package WorkConnect.controller;

import WorkConnect.entity.Job;
import WorkConnect.service.JobService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
public class JobController {

    @Autowired
    private JobService jobService;

    // Post a new job
    @PostMapping("/post")
    public Job postJob(@RequestBody Job job) {

        return jobService.postJob(job);
    }

    // Get all available jobs
    @GetMapping("/available")
    public List<Job> getAvailableJobs() {

        return jobService.getAvailableJobs();
    }

    // Get jobs posted by an employer
    @GetMapping("/employer/{email}")
    public List<Job> getEmployerJobs(@PathVariable String email) {

        return jobService.getEmployerJobs(email);
    }
}
