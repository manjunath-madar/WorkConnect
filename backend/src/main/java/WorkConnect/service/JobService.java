package WorkConnect.service;

import WorkConnect.entity.Job;
import WorkConnect.repository.JobRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class JobService {

    @Autowired
    private JobRepository jobRepository;

    // Post a new job
    public Job postJob(Job job) {

        job.setStatus("Open");

        return jobRepository.save(job);
    }

    // Get all available jobs
    public List<Job> getAvailableJobs() {

        return jobRepository.findByStatus("Open");
    }

    // Get jobs posted by an employer
    public List<Job> getEmployerJobs(String employerEmail) {

        return jobRepository.findByEmployerEmail(employerEmail);
    }
}