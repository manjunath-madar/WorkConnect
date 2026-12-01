console.log("Welcome to WorkConnect!");

// Registration System
// ==========================================
// REGISTRATION AND LOGIN SYSTEM
// ==========================================

const workerBtn = document.getElementById("workerBtn");
const employerBtn = document.getElementById("employerBtn");

const workerFields = document.getElementById("workerFields");
const employerFields = document.getElementById("employerFields");

const roleInput = document.getElementById("role");


// ==========================================
// REGISTRATION ROLE SELECTION
// ==========================================

if (workerBtn && employerBtn && roleInput) {

    workerBtn.addEventListener("click", function() {

        workerFields.classList.remove("hidden");
        employerFields.classList.add("hidden");

        workerBtn.classList.add("active");
        employerBtn.classList.remove("active");

        roleInput.value = "worker";

    });


    employerBtn.addEventListener("click", function() {

        employerFields.classList.remove("hidden");
        workerFields.classList.add("hidden");

        employerBtn.classList.add("active");
        workerBtn.classList.remove("active");

        roleInput.value = "employer";

    });

}


// ==========================================
// REGISTRATION BACKEND CONNECTION
// ==========================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const message = document.getElementById("registerMessage");

        const name = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const phone = document.getElementById("phone").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const selectedRole = roleInput.value.toLowerCase();

        message.textContent = "";

        // Validate role

        if (selectedRole !== "worker" && selectedRole !== "employer") {

            message.textContent = "Please select Worker or Employer!";
            return;

        }

        // Validate fields

        if (!name || !email || !phone || !password || !confirmPassword) {

            message.textContent = "Please fill in all required fields!";
            return;

        }

        if (password !== confirmPassword) {

            message.textContent = "Passwords do not match!";
            return;

        }

        if (!/^[0-9]{10}$/.test(phone)) {

            message.textContent = "Please enter a valid 10-digit mobile number!";
            return;

        }

        // Get additional profile details

        let user = {

            name: name,
            email: email,
            phone: phone,
            role: selectedRole

        };

        if (selectedRole === "worker") {

            user.location =
                document.getElementById("workerLocation").value.trim();

            user.skill =
                document.getElementById("workerSkill").value.trim();

            user.availability =
                document.getElementById("availability").value;

        } else {

            user.businessName =
                document.getElementById("businessName").value.trim();

            user.businessType =
                document.getElementById("businessType").value.trim();

            user.businessLocation =
                document.getElementById("businessLocation").value.trim();

            // Dashboard also uses location

            user.location = user.businessLocation;

        }

        try {

            const response = await fetch(
                "http://localhost:8080/api/users/register",
                {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        name: name,
                        email: email,
                        phone: phone,
                        password: password,
                        role: selectedRole

                    })

                }
            );

            const resultText = await response.text();

            let result = {};

            try {

                result = JSON.parse(resultText);

            } catch (error) {

                result = {};

            }

            if (!response.ok) {

                message.textContent =
                    result.message || resultText || "Registration failed!";

                return;

            }

            // Save backend ID if available

            user.id = result.id || null;

            // Save user profile locally

            let users = JSON.parse(
                localStorage.getItem("workConnectUsers")
            ) || [];

            // Prevent duplicate local records

            users = users.filter(function(existingUser) {

                return existingUser.email !== email;

            });

            users.push(user);

            localStorage.setItem(
                "workConnectUsers",
                JSON.stringify(users)
            );

            message.textContent = "Registration successful!";

            setTimeout(function() {

                window.location.href = "login.html";

            }, 1000);

        } catch (error) {

            console.error("Registration Error:", error);

            message.textContent =
                "Cannot connect to server. Please start the backend!";

        }

    });

}


// ==========================================
// LOGIN ROLE SELECTION
// ==========================================

let selectedLoginRole = "worker";

const workerLoginBtn = document.getElementById("workerLoginBtn");
const employerLoginBtn = document.getElementById("employerLoginBtn");


if (workerLoginBtn && employerLoginBtn) {

    workerLoginBtn.addEventListener("click", function() {

        selectedLoginRole = "worker";

        workerLoginBtn.classList.add("active");
        employerLoginBtn.classList.remove("active");

    });


    employerLoginBtn.addEventListener("click", function() {

        selectedLoginRole = "employer";

        employerLoginBtn.classList.add("active");
        workerLoginBtn.classList.remove("active");

    });

}


// ==========================================
// LOGIN BACKEND CONNECTION
// ==========================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const message = document.getElementById("loginMessage");

        const email = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("loginPassword").value;

        message.textContent = "";

        if (!email || !password) {

            message.textContent = "Please enter email and password!";
            return;

        }

        try {

            const response = await fetch(
                "http://localhost:8080/api/users/login",
                {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        email: email,
                        password: password

                    })

                }
            );

            const resultText = await response.text();

            let result = {};

            try {

                result = JSON.parse(resultText);

            } catch (error) {

                result = {};

            }

            if (!response.ok) {

                message.textContent =
                    result.message || resultText || "Invalid email or password!";

                return;

            }

            // Find local profile

            const users = JSON.parse(
                localStorage.getItem("workConnectUsers")
            ) || [];

            const localUser = users.find(function(user) {

                return user.email.toLowerCase() === email;

            });

            // Get role from backend or local profile

            const backendRole = result.role || "";

            const accountRole = (
                backendRole || (localUser ? localUser.role : "")
            ).toLowerCase();

            // Check account role

            if (!accountRole) {

                message.textContent =
                    "Account role not found. Please register again.";

                return;

            }

            if (accountRole !== selectedLoginRole) {

                message.textContent =
                    "Please select the correct account type!";

                return;

            }

            // Combine backend details and local profile

            const loggedInUser = {

                ...(localUser || {}),
                ...result,

                email: email,
                role: accountRole

            };

            // Make sure profile details are preserved

            if (localUser) {

                loggedInUser.businessName =
                    localUser.businessName || result.businessName;

                loggedInUser.businessType =
                    localUser.businessType || result.businessType;

                loggedInUser.businessLocation =
                    localUser.businessLocation || result.businessLocation;

                loggedInUser.location =
                    localUser.location || result.location ||
                    localUser.businessLocation;

                loggedInUser.skill =
                    localUser.skill || result.skill;

                loggedInUser.availability =
                    localUser.availability || result.availability;

                loggedInUser.phone =
                    result.phone || localUser.phone;

                loggedInUser.name =
                    result.name || localUser.name;

            }

            // Save logged-in user

            localStorage.setItem(
                "loggedInUser",
                JSON.stringify(loggedInUser)
            );

            message.textContent = "Login successful!";

            // Redirect according to role

            setTimeout(function() {

                if (accountRole === "worker") {

                    window.location.href = "worker-dashboard.html";

                } else {

                    window.location.href = "employer-dashboard.html";

                }

            }, 1000);

        } catch (error) {

            console.error("Login Error:", error);

            message.textContent =
                "Cannot connect to server. Please start the backend!";

        }

    });

}

// Worker Dashboard

const currentUser = JSON.parse(localStorage.getItem("loggedInUser"));

const logoutBtn = document.getElementById("logoutBtn");


if (window.location.pathname.endsWith("worker-dashboard.html")) {

    // Check Login

    if (!currentUser || currentUser.role !== "worker") {

        window.location.href = "login.html";

    } else {

        // Welcome Message

        document.getElementById("welcomeMessage").textContent =
            "Welcome, " + currentUser.name + "!";

            // Update Applied Jobs Count

const applications = JSON.parse(
    localStorage.getItem("workConnectApplications")
) || [];

const myApplications = applications.filter(function(application) {
    return application.workerPhone === currentUser.phone ||
           application.workerEmail === currentUser.email;
});

// Count each job only once

const uniqueJobIds = [];

myApplications.forEach(function(application) {

    if (!uniqueJobIds.includes(Number(application.jobId))) {
        uniqueJobIds.push(Number(application.jobId));
    }

});

document.getElementById("appliedCount").textContent =
    uniqueJobIds.length;

        document.getElementById("workerName").textContent =
            currentUser.name;


        // Worker Information

        document.getElementById("workerSkill").textContent =
            currentUser.skill || "Not added";

        document.getElementById("workerLocation").textContent =
            currentUser.location || "Not added";


        // Profile Information

        document.getElementById("profileName").textContent =
            currentUser.name;

        document.getElementById("profilePhone").textContent =
            currentUser.phone;

        document.getElementById("profileSkill").textContent =
            currentUser.skill || "Not added";

        document.getElementById("profileLocation").textContent =
            currentUser.location || "Not added";

        document.getElementById("profileAvailability").textContent =
            currentUser.availability || "Not added";

    }

}


// Worker Logout

if (logoutBtn) {

    logoutBtn.addEventListener("click", function () {

        localStorage.removeItem("loggedInUser");

        showNotification("Logged out successfully!", "success");

        setTimeout(function() {
            window.location.href = "login.html";
        }, 1500);

    });

}

// Employer Dashboard

const employerLogoutBtn =
    document.getElementById("employerLogoutBtn");


if (window.location.pathname.endsWith("employer-dashboard.html")) {

    const employer = JSON.parse(
        localStorage.getItem("loggedInUser")
    );

    // Check Employer Login

    if (!employer || employer.role !== "employer") {

        window.location.href = "login.html";

    } else {

        // Welcome Information

        document.getElementById("employerWelcome").textContent =
            "Welcome, " + employer.name + "!";

        document.getElementById("employerName").textContent =
            employer.name;


        // Business Information

        document.getElementById("businessName").textContent =
            employer.businessName || "Not added";

        document.getElementById("businessLocation").textContent =
            employer.location || "Not added";


        // Profile Information

        document.getElementById("profileEmployerName").textContent =
            employer.name;

        document.getElementById("profileEmployerPhone").textContent =
            employer.phone;

        document.getElementById("profileBusinessName").textContent =
            employer.businessName || "Not added";

        document.getElementById("profileBusinessType").textContent =
            employer.businessType || "Not added";

        document.getElementById("profileBusinessLocation").textContent =
            employer.location || "Not added";


        // Get Posted Jobs

        const jobs = JSON.parse(
            localStorage.getItem("workConnectJobs")
        ) || [];

        const myJobs = jobs.filter(
            job => job.employerPhone === employer.phone
        );

        document.getElementById("totalJobs").textContent =
            myJobs.length;


        // Display Jobs

        const employerJobs = document.getElementById("employerJobs");

        employerJobs.innerHTML = "";

        if (myJobs.length === 0) {

            employerJobs.innerHTML = `
                <div class="empty-state">
                    <h3>No Jobs Posted Yet</h3>
                    <p>You haven't posted any jobs yet.</p>
                    <p>Create your first job posting to get started!</p>
                </div>
            `;

        }
        
        else {

            myJobs.forEach(function(job) {

                const applications = JSON.parse(
                    localStorage.getItem("workConnectApplications")
                    ) || [];

                const applicationCount = applications.filter(function(application) {
                    return application.jobId === job.id;
                }).length;

                employerJobs.innerHTML += `

                    <div class="employer-job-card">

                        <span class="job-category">
                            ${job.category}
                        </span>

                        <h3>${job.title}</h3>

                        <p>${job.description}</p>

                        <p>📍 ${job.location}</p>

                        <p>💰 ₹${job.salary} / Day</p>

                        <p>👥 Workers: ${job.workers}</p>

                        <p>📩 Applications Received: ${applicationCount}</p>

                        <button class="view-applications-btn" data-job-id="${job.id}">👥 View Applications</button>

                        <p>📅 Posted: ${job.postedDate}</p>

                        <span class="job-status">${job.status}</span>

                        <button class="edit-job-btn" data-job-id="${job.id}">✏️ Edit Job</button>

                        <button class="delete-job-btn" data-job-id="${job.id}">🗑️ Delete Job</button>

                        <button class="toggle-job-btn" data-job-id="${job.id}">${job.status === "Active" ? "🔒 Close Job" : "🔓 Reopen Job"}
                        </button>

                    </div>

                `;

            });

        }

    }

}


// Step 15.3.1 - Custom Edit Job Modal

const employerJobsContainer = document.getElementById("employerJobs");

// View My Jobs Button

const viewJobsBtn = document.getElementById("viewJobsBtn");

if (viewJobsBtn && employerJobsContainer) {

    viewJobsBtn.addEventListener("click", function() {

        employerJobsContainer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

}

const editJobModal = document.getElementById("editJobModal");

const editJobTitle = document.getElementById("editJobTitle");
const editJobDescription = document.getElementById("editJobDescription");
const editJobLocation = document.getElementById("editJobLocation");
const editJobSalary = document.getElementById("editJobSalary");

const saveJobChangesBtn = document.getElementById("saveJobChangesBtn");
const cancelJobEditBtn = document.getElementById("cancelJobEditBtn");

let editingJobId = null;


// Open Edit Modal

if (employerJobsContainer && editJobModal) {

    employerJobsContainer.addEventListener("click", function(event) {

        if (event.target.classList.contains("edit-job-btn")) {

            editingJobId = Number(event.target.dataset.jobId);

            const jobs = JSON.parse(
                localStorage.getItem("workConnectJobs")
            ) || [];

            const job = jobs.find(function(job) {
                return job.id === editingJobId;
            });

            if (!job) {
                showNotification("Job not found!", "error");
                return;
            }

            // Fill Existing Job Details

            editJobTitle.value = job.title;
            editJobDescription.value = job.description;
            editJobLocation.value = job.location;
            editJobSalary.value = job.salary;

            // Show Modal

            editJobModal.classList.remove("hidden");

        }

    });

}


// Save Job Changes

if (saveJobChangesBtn) {

    saveJobChangesBtn.addEventListener("click", function() {

        const title = editJobTitle.value.trim();
        const description = editJobDescription.value.trim();
        const location = editJobLocation.value.trim();
        const salary = Number(editJobSalary.value);

        if (
            title === "" ||
            description === "" ||
            location === "" ||
            !Number.isFinite(salary) ||
            salary <= 0
        ) {

            showNotification("Please enter valid job details!", "error");
            return;

        }

        const jobs = JSON.parse(
            localStorage.getItem("workConnectJobs")
        ) || [];

        const job = jobs.find(function(job) {
            return job.id === editingJobId;
        });

        if (!job) {
            showNotification("Job not found!", "error");
            return;
        }

        // Update Job Details

        job.title = title;
        job.description = description;
        job.location = location;
        job.salary = salary;

        localStorage.setItem(
            "workConnectJobs",
            JSON.stringify(jobs)
        );

        editJobModal.classList.add("hidden");

        showNotification("Job updated successfully!", "success");

        setTimeout(function() {
            location.reload();
        }, 1000);

    });

}


// Cancel Editing

if (cancelJobEditBtn) {

    cancelJobEditBtn.addEventListener("click", function() {

        editJobModal.classList.add("hidden");

        editingJobId = null;

    });

}

// Step 15.4.2 - Custom Delete Job Modal

const deleteJobModal = document.getElementById("deleteJobModal");
const confirmDeleteJobBtn = document.getElementById("confirmDeleteJobBtn");
const cancelDeleteJobBtn = document.getElementById("cancelDeleteJobBtn");

let deletingJobId = null;


// Open Delete Confirmation Modal

if (employerJobsContainer && deleteJobModal) {

    employerJobsContainer.addEventListener("click", function(event) {

        if (event.target.classList.contains("delete-job-btn")) {

            deletingJobId = Number(event.target.dataset.jobId);

            deleteJobModal.classList.remove("hidden");

        }

    });

}


// Confirm Delete

if (confirmDeleteJobBtn) {

    confirmDeleteJobBtn.addEventListener("click", function() {

        const jobs = JSON.parse(
            localStorage.getItem("workConnectJobs")
        ) || [];

        const updatedJobs = jobs.filter(function(job) {
            return job.id !== deletingJobId;
        });

        if (updatedJobs.length === jobs.length) {
            showNotification("Job not found!", "error");
            return;
        }

        localStorage.setItem(
            "workConnectJobs",
            JSON.stringify(updatedJobs)
        );

        deleteJobModal.classList.add("hidden");

        showNotification("Job deleted successfully!", "success");

        setTimeout(function() {
            location.reload();
        }, 1000);

    });

}


// Cancel Delete

if (cancelDeleteJobBtn) {

    cancelDeleteJobBtn.addEventListener("click", function() {

        deleteJobModal.classList.add("hidden");

        deletingJobId = null;

    });

}

// Step 15.5.2 - Custom Close / Reopen Job Modal

const toggleJobModal = document.getElementById("toggleJobModal");

const toggleJobModalTitle = document.getElementById("toggleJobModalTitle");

const toggleJobModalMessage = document.getElementById("toggleJobModalMessage");

const confirmToggleJobBtn = document.getElementById("confirmToggleJobBtn");

const cancelToggleJobBtn = document.getElementById("cancelToggleJobBtn");

let togglingJobId = null;
let nextJobStatus = "";


// Open Confirmation Modal

if (employerJobsContainer && toggleJobModal) {

    employerJobsContainer.addEventListener("click", function(event) {

        if (event.target.classList.contains("toggle-job-btn")) {

            togglingJobId = Number(event.target.dataset.jobId);

            const jobs = JSON.parse(
                localStorage.getItem("workConnectJobs")
            ) || [];

            const job = jobs.find(function(job) {
                return job.id === togglingJobId;
            });

            if (!job) {
                showNotification("Job not found!", "error");
                return;
            }

            if (job.status === "Active") {

                nextJobStatus = "Closed";

                toggleJobModalTitle.textContent = "Close Job";

                toggleJobModalMessage.textContent =
                    "Are you sure you want to close this job?";

            } else {

                nextJobStatus = "Active";

                toggleJobModalTitle.textContent = "Reopen Job";

                toggleJobModalMessage.textContent =
                    "Are you sure you want to reopen this job?";

            }

            toggleJobModal.classList.remove("hidden");

        }

    });

}


// Confirm Close / Reopen

if (confirmToggleJobBtn) {

    confirmToggleJobBtn.addEventListener("click", function() {

        const jobs = JSON.parse(
            localStorage.getItem("workConnectJobs")
        ) || [];

        const job = jobs.find(function(job) {
            return job.id === togglingJobId;
        });

        if (!job) {
            showNotification("Job not found!", "error");
            toggleJobModal.classList.add("hidden");
            return;
        }

        job.status = nextJobStatus;

        localStorage.setItem(
            "workConnectJobs",
            JSON.stringify(jobs)
        );

        toggleJobModal.classList.add("hidden");

        if (nextJobStatus === "Closed") {

            showNotification("Job closed successfully!", "success");

        } else {

            showNotification("Job reopened successfully!", "success");

        }

        setTimeout(function() {
            location.reload();
        }, 1000);

    });

}


// Cancel Close / Reopen

if (cancelToggleJobBtn) {

    cancelToggleJobBtn.addEventListener("click", function() {

        toggleJobModal.classList.add("hidden");

        togglingJobId = null;
        nextJobStatus = "";

    });

}



// Employer Logout

if (employerLogoutBtn) {

    employerLogoutBtn.addEventListener("click", function() {

        localStorage.removeItem("loggedInUser");

        showNotification("Logged out successfully!", "success");

        setTimeout(function() {
            window.location.href = "login.html";
        }, 1500);

    });

}

// Worker Profile Editing

const workerEditBtn = document.getElementById("editProfileBtn");
const workerEditForm = document.getElementById("editProfileForm");
const workerCancelBtn = document.getElementById("cancelEditBtn");

const profileMessage = document.getElementById("profileMessage");


if (workerEditBtn && workerEditForm) {

    workerEditBtn.addEventListener("click", function () {

        // Display the edit form
        workerEditForm.classList.remove("hidden");

        // Fill existing profile information
        document.getElementById("editName").value = currentUser.name;
        document.getElementById("editPhone").value = currentUser.phone;
        document.getElementById("editSkill").value = currentUser.skill;
        document.getElementById("editLocation").value = currentUser.location;
        document.getElementById("editAvailability").value = currentUser.availability;

        profileMessage.textContent = "";
        profileMessage.className = "";

    });

}


// Cancel Editing

if (workerCancelBtn) {

    workerCancelBtn.addEventListener("click", function () {

        workerEditForm.classList.add("hidden");

        profileMessage.textContent = "";
        profileMessage.className = "";

    });

}


// Save Updated Worker Profile

const saveProfileBtn = document.getElementById("saveProfileBtn");

if (saveProfileBtn) {

    saveProfileBtn.addEventListener("click", function () {

        // Get Updated Values

        const updatedName = document.getElementById("editName").value.trim();
        const updatedPhone = document.getElementById("editPhone").value.trim();
        const updatedSkill = document.getElementById("editSkill").value.trim();
        const updatedLocation = document.getElementById("editLocation").value.trim();
        const updatedAvailability = document.getElementById("editAvailability").value.trim();


        // Clear Previous Message

        profileMessage.textContent = "";
        profileMessage.className = "";


        // Validate Empty Fields

        if (!updatedName || !updatedPhone || !updatedSkill ||
            !updatedLocation || !updatedAvailability) {

            profileMessage.textContent = "Please fill in all fields!";
            profileMessage.className = "error-message";

            return;
        }


        // Validate Mobile Number

        if (!/^[0-9]{10}$/.test(updatedPhone)) {

            profileMessage.textContent = "Please enter a valid 10-digit mobile number!";
            profileMessage.className = "error-message";

            return;
        }


        // Get Registered Users

        let users = JSON.parse(localStorage.getItem("workConnectUsers")) || [];


        // Check Duplicate Phone Number

        const phoneExists = users.some(function (user) {

            return user.phone === updatedPhone &&
                   user.phone !== currentUser.phone;

        });


        if (phoneExists) {

            profileMessage.textContent = "This mobile number is already registered!";
            profileMessage.className = "error-message";

            return;
        }


        const oldPhone = currentUser.phone;


        // Update Current User

        currentUser.name = updatedName;
        currentUser.phone = updatedPhone;
        currentUser.skill = updatedSkill;
        currentUser.location = updatedLocation;
        currentUser.availability = updatedAvailability;


        // Update Registered Users List

        const userIndex = users.findIndex(function (user) {

            return user.phone === oldPhone &&
                   user.role === "worker";

        });


        if (userIndex !== -1) {

            users[userIndex] = currentUser;

        }


        // Save Updated Information

        localStorage.setItem("workConnectUsers", JSON.stringify(users));

        localStorage.setItem("loggedInUser", JSON.stringify(currentUser));


        // Update Dashboard Details

        document.getElementById("workerName").textContent = updatedName;

        document.getElementById("workerSkill").textContent = updatedSkill;

        document.getElementById("workerLocation").textContent = updatedLocation;


        // Update Profile Information

        document.getElementById("profileName").textContent = updatedName;

        document.getElementById("profilePhone").textContent = updatedPhone;

        document.getElementById("profileSkill").textContent = updatedSkill;

        document.getElementById("profileLocation").textContent = updatedLocation;

        document.getElementById("profileAvailability").textContent = updatedAvailability;


        // Display Success Message

        profileMessage.textContent = "Profile updated successfully!";

        profileMessage.className = "success-message";


        // Hide Edit Form

        workerEditForm.classList.add("hidden");

    });

}

// Step 7.2 - Post a Job (Backend Connection)

const postJobForm = document.getElementById("postJobForm");

if (postJobForm) {

    postJobForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const postJobMessage = document.getElementById("postJobMessage");

        postJobMessage.textContent = "";
        postJobMessage.className = "";

        // Check Logged-in Employer

        if (!currentUser || currentUser.role !== "employer") {

            postJobMessage.textContent = "Please login as an employer!";
            postJobMessage.className = "error-message";

            setTimeout(function() {
                window.location.href = "login.html";
            }, 1500);

            return;
        }

        // Get Job Details

        const jobTitle = document.getElementById("jobTitle").value.trim();
        const jobCategory = document.getElementById("jobCategory").value;
        const jobDescription = document.getElementById("jobDescription").value.trim();
        const jobLocation = document.getElementById("jobLocation").value.trim();
        const jobSalary = Number(document.getElementById("jobSalary").value);
        const workers = Number(document.getElementById("workersRequired").value);

        // Validate Fields

        if (!jobTitle || !jobCategory || !jobDescription ||
            !jobLocation || !document.getElementById("jobSalary").value ||
            !document.getElementById("workersRequired").value) {

            postJobMessage.textContent = "Please fill in all fields!";
            postJobMessage.className = "error-message";
            return;
        }

        if (!Number.isFinite(jobSalary) || jobSalary <= 0) {

            postJobMessage.textContent = "Please enter a valid salary!";
            postJobMessage.className = "error-message";
            return;
        }

        if (!Number.isInteger(workers) || workers <= 0) {

            postJobMessage.textContent = "Please enter a valid number of workers!";
            postJobMessage.className = "error-message";
            return;
        }

        // Prepare Backend Data

        const jobData = {

            jobTitle: jobTitle,
            category: jobCategory,
            description: jobDescription,
            location: jobLocation,
            dailySalary: jobSalary,
            workersRequired: workers,
            employerEmail: currentUser.email,
            status: "Open"

        };

        try {

            // Send Job Details to Spring Boot

            const response = await fetch("http://localhost:8080/api/jobs/post", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(jobData)

            });

            const resultText = await response.text();

            let result = {};

            try {
                result = JSON.parse(resultText);
            } catch (error) {
                result = {};
            }

            if (!response.ok) {

                postJobMessage.textContent =
                    result.message || resultText || "Unable to post job!";

                postJobMessage.className = "error-message";
                return;
            }

            // Create Local Job Object

            const newJob = {

                id: result.id,
                employerEmail: currentUser.email,
                employerPhone: currentUser.phone,
                employerName: currentUser.name,
                businessName: currentUser.businessName,

                title: jobTitle,
                category: jobCategory,
                description: jobDescription,
                location: jobLocation,
                salary: jobSalary,
                workers: workers,

                status: "Active",
                postedDate: new Date().toLocaleDateString()

            };

            // Save in LocalStorage for Existing Features

            let jobs = JSON.parse(localStorage.getItem("workConnectJobs")) || [];

            jobs.push(newJob);

            localStorage.setItem("workConnectJobs", JSON.stringify(jobs));

            // Success Message

            postJobMessage.textContent = "Job posted successfully!";
            postJobMessage.className = "success-message";

            // Redirect to Employer Dashboard

            setTimeout(function() {

                window.location.href = "employer-dashboard.html";

            }, 1500);

        } catch (error) {

            postJobMessage.textContent =
                "Cannot connect to server. Please try again.";

            postJobMessage.className = "error-message";

            console.error("Job Posting Error:", error);

        }

    });

}


// Employer Profile Editing

const employerEditBtn = document.getElementById("editEmployerProfileBtn");
const employerEditForm = document.getElementById("editEmployerProfileForm");
const employerCancelBtn = document.getElementById("cancelEmployerEditBtn");

const employerProfileMessage = document.getElementById("employerProfileMessage");


// Display Edit Form

if (employerEditBtn && employerEditForm) {

    employerEditBtn.addEventListener("click", function () {

        employerEditForm.classList.remove("hidden");

        // Fill existing information
        document.getElementById("editEmployerName").value = currentUser.name;
        document.getElementById("editEmployerPhone").value = currentUser.phone;
        document.getElementById("editBusinessName").value = currentUser.businessName || "";
        document.getElementById("editBusinessType").value = currentUser.businessType || "";
        document.getElementById("editBusinessLocation").value = currentUser.location || "";

        employerProfileMessage.textContent = "";
        employerProfileMessage.className = "";

    });

}


// Cancel Editing

if (employerCancelBtn) {

    employerCancelBtn.addEventListener("click", function () {

        employerEditForm.classList.add("hidden");

        employerProfileMessage.textContent = "";
        employerProfileMessage.className = "";

    });

}


// Save Updated Employer Profile

const saveEmployerProfileBtn = document.getElementById("saveEmployerProfileBtn");

if (saveEmployerProfileBtn) {

    saveEmployerProfileBtn.addEventListener("click", function () {

        // Get Updated Values

        const updatedName = document.getElementById("editEmployerName").value.trim();
        const updatedPhone = document.getElementById("editEmployerPhone").value.trim();
        const updatedBusinessName = document.getElementById("editBusinessName").value.trim();
        const updatedBusinessType = document.getElementById("editBusinessType").value.trim();
        const updatedLocation = document.getElementById("editBusinessLocation").value.trim();


        // Clear Previous Message

        employerProfileMessage.textContent = "";
        employerProfileMessage.className = "";


        // Validate Empty Fields

        if (!updatedName || !updatedPhone || !updatedBusinessName ||
            !updatedBusinessType || !updatedLocation) {

            employerProfileMessage.textContent = "Please fill in all fields!";
            employerProfileMessage.className = "error-message";

            return;
        }


        // Validate Mobile Number

        if (!/^[0-9]{10}$/.test(updatedPhone)) {

            employerProfileMessage.textContent = "Please enter a valid 10-digit mobile number!";
            employerProfileMessage.className = "error-message";

            return;
        }


        // Get Registered Users

        let users = JSON.parse(localStorage.getItem("workConnectUsers")) || [];

        const oldPhone = currentUser.phone;


        // Check Duplicate Phone Number

        const phoneExists = users.some(function (user) {

            return user.phone === updatedPhone &&
                   user.phone !== oldPhone;

        });


        if (phoneExists) {

            employerProfileMessage.textContent = "This mobile number is already registered!";
            employerProfileMessage.className = "error-message";

            return;
        }


        // Find Employer Account

        const userIndex = users.findIndex(function (user) {

            return user.phone === oldPhone &&
                   user.role === "employer";

        });


        if (userIndex === -1) {

            employerProfileMessage.textContent = "Employer account not found!";
            employerProfileMessage.className = "error-message";

            return;
        }


        // Update Employer Information

        currentUser.name = updatedName;
        currentUser.phone = updatedPhone;
        currentUser.businessName = updatedBusinessName;
        currentUser.businessType = updatedBusinessType;
        currentUser.location = updatedLocation;


        // Update LocalStorage

        users[userIndex] = currentUser;

        localStorage.setItem("workConnectUsers", JSON.stringify(users));

        localStorage.setItem("loggedInUser", JSON.stringify(currentUser));


        // Update Dashboard Information

        document.getElementById("employerWelcome").textContent = "Welcome, " + updatedName + "!";

        document.getElementById("employerName").textContent = updatedName;

        document.getElementById("businessName").textContent = updatedBusinessName;

        document.getElementById("businessLocation").textContent = updatedLocation;


        // Update Profile Information

        document.getElementById("profileEmployerName").textContent = updatedName;

        document.getElementById("profileEmployerPhone").textContent = updatedPhone;

        document.getElementById("profileBusinessName").textContent = updatedBusinessName;

        document.getElementById("profileBusinessType").textContent = updatedBusinessType;

        document.getElementById("profileBusinessLocation").textContent = updatedLocation;


        // Display Success Message

        employerProfileMessage.textContent = "Employer profile updated successfully!";

        employerProfileMessage.className = "success-message";


        // Hide Edit Form

        employerEditForm.classList.add("hidden");

    });

}


// Step 8.2 - Display, Search and Filter Available Jobs (Backend)

const availableJobsContainer = document.getElementById("availableJobs");

if (availableJobsContainer) {

    async function loadAvailableJobs() {

        try {

            // Get Jobs from Spring Boot Backend

            const response = await fetch(
                "http://localhost:8080/api/jobs/available"
            );

            if (!response.ok) {
                throw new Error("Unable to load jobs");
            }

            const backendJobs = await response.json();

            // Convert Backend Job Data into Existing Frontend Format

            const activeJobs = backendJobs.map(function(job) {

                return {

                    id: job.id,
                    employerEmail: job.employerEmail,

                    title: job.jobTitle,
                    category: job.category,
                    description: job.description,
                    location: job.location,

                    salary: job.dailySalary,
                    workers: job.workersRequired,

                    businessName: job.employerEmail,

                    status: "Active",
                    postedDate: new Date().toLocaleDateString()

                };

            });

            // Save Backend Jobs in LocalStorage
            // This supports existing job details and application features.

            let localJobs =
                JSON.parse(localStorage.getItem("workConnectJobs")) || [];

            activeJobs.forEach(function(job) {

                const existingIndex = localJobs.findIndex(function(localJob) {
                    return localJob.id === job.id;
                });



                if (existingIndex !== -1) {

                        // Update existing job details from backend
                        // Preserve employer information stored locally

                        localJobs[existingIndex].title = job.title;
                        localJobs[existingIndex].category = job.category;
                        localJobs[existingIndex].description = job.description;
                        localJobs[existingIndex].location = job.location;
                        localJobs[existingIndex].salary = job.salary;
                        localJobs[existingIndex].workers = job.workers;
                        localJobs[existingIndex].employerEmail = job.employerEmail;

                } else {

                        localJobs.push(job);

                }




            });

            localStorage.setItem(
                "workConnectJobs",
                JSON.stringify(localJobs)
            );

            const jobCategoryFilter =
                document.getElementById("jobCategoryFilter");

            const jobSearchInput =
                document.getElementById("jobSearchInput");

            const jobSearchBtn =
                document.getElementById("jobSearchBtn");


            // Step 1: Load Job Categories

            if (jobCategoryFilter) {

                const categories = [...new Set(
                    activeJobs.map(function(job) {
                        return job.category;
                    })
                )];

                categories.forEach(function(category) {

                    jobCategoryFilter.innerHTML += `
                        <option value="${category}">${category}</option>
                    `;

                });

            }


            // Step 2: Display and Filter Jobs

            function renderWorkConnectAvailableJobs(searchText = "") {

                const filteredJobs = activeJobs.filter(function(job) {

                    const matchesSearch =
                        job.title.toLowerCase().includes(searchText) ||
                        job.category.toLowerCase().includes(searchText) ||
                        job.location.toLowerCase().includes(searchText);

                    const selectedCategory = jobCategoryFilter
                        ? jobCategoryFilter.value
                        : "all";

                    const matchesCategory =
                        selectedCategory === "all" ||
                        job.category === selectedCategory;

                    return matchesSearch && matchesCategory;

                });


                if (filteredJobs.length === 0) {

                    if (activeJobs.length === 0) {

                        availableJobsContainer.innerHTML = `
                            <div class="empty-state">
                                <h3>No Jobs Available</h3>
                                <p>No jobs available right now. Please check back later.</p>
                            </div>
                        `;

                    } else {

                        availableJobsContainer.innerHTML = `
                            <div class="empty-state">
                                <h3>No Matching Jobs Found</h3>
                                <p>Try changing your search or category filter.</p>
                            </div>
                        `;

                    }

                } else {

                    availableJobsContainer.innerHTML =
                        filteredJobs.map(function(job) {

                            return `
                                <div class="job-card">

                                    <span class="job-category">
                                        ${job.category}
                                    </span>

                                    <h3>${job.title}</h3>

                                    <p>${job.description}</p>

                                    <p>📍 Location: ${job.location}</p>

                                    <p>💰 Salary: ₹${job.salary} / Day</p>

                                    <p>👥 Workers Required: ${job.workers}</p>

                                    <p>🏢 Employer: ${job.businessName}</p>

                                    <a href="job-details.html?jobId=${job.id}"
                                       class="view-details-btn">
                                        View Details
                                    </a>

                                    <button class="apply-btn"
                                            data-job-id="${job.id}">
                                        Apply Now
                                    </button>

                                </div>
                            `;

                        }).join("");

                }

            }


            // Step 3: Display All Jobs Initially

            renderWorkConnectAvailableJobs();


            // Step 4: Search Button

            if (jobSearchBtn && jobSearchInput) {

                jobSearchBtn.addEventListener("click", function() {

                    const searchText =
                        jobSearchInput.value.trim().toLowerCase();

                    renderWorkConnectAvailableJobs(searchText);

                });


                // Search Using Enter Key

                jobSearchInput.addEventListener("keydown", function(event) {

                    if (event.key === "Enter") {

                        const searchText =
                            jobSearchInput.value.trim().toLowerCase();

                        renderWorkConnectAvailableJobs(searchText);

                    }

                });

            }


            // Step 5: Category Filter

            if (jobCategoryFilter) {

                jobCategoryFilter.addEventListener("change", function() {

                    const searchText = jobSearchInput
                        ? jobSearchInput.value.trim().toLowerCase()
                        : "";

                    renderWorkConnectAvailableJobs(searchText);

                });

            }

        } catch (error) {

            console.error("Available Jobs Error:", error);

            availableJobsContainer.innerHTML = `
                <div class="empty-state">
                    <h3>Unable to Load Jobs</h3>
                    <p>Please try again later.</p>
                </div>
            `;

        }

    }

    loadAvailableJobs();

}

// Step 9.2 - Worker Job Application

// Step 9.2 - Worker Job Application (Backend Connection)

const availableJobs = document.getElementById("availableJobs");

if (availableJobs) {

    availableJobs.addEventListener("click", async function(event) {

        // Check whether Apply button was clicked

        if (!event.target.classList.contains("apply-btn")) {
            return;
        }

        // Check logged-in worker

        if (!currentUser || currentUser.role !== "worker") {

            showNotification(
                "Please login as a worker to apply for jobs!",
                "error"
            );

            setTimeout(function() {
                window.location.href = "login.html";
            }, 1500);

            return;
        }

        const jobId = Number(event.target.dataset.jobId);

        // Get selected job

        const jobs = JSON.parse(
            localStorage.getItem("workConnectJobs")
        ) || [];

        const selectedJob = jobs.find(function(job) {
            return job.id === jobId;
        });

        if (!selectedJob) {
            showNotification("Job not found!", "error");
            return;
        }

        // Get existing applications

        let applications = JSON.parse(
            localStorage.getItem("workConnectApplications")
        ) || [];

        // Check duplicate application

        const alreadyApplied = applications.some(function(application) {

            return application.jobId === jobId &&
                   application.workerEmail === currentUser.email;

        });

        if (alreadyApplied) {

            showNotification(
                "You have already applied for this job!",
                "error"
            );

            return;
        }

        // Prepare Backend Application Data

        const applicationData = {

            jobId: jobId,
            workerName: currentUser.name,
            workerEmail: currentUser.email

        };

        try {

            // Send Application to Spring Boot

            const response = await fetch(
                "http://localhost:8080/api/applications/apply",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(applicationData)
                }
            );

            const resultText = await response.text();

            let result = {};

            try {
                result = JSON.parse(resultText);
            } catch (error) {
                result = {};
            }

            if (!response.ok) {

                showNotification(
                    result.message || resultText || "Application failed!",
                    "error"
                );

                return;
            }

            // Create Local Application Object

            const newApplication = {

                id: result.id,
                jobId: jobId,

                workerName: currentUser.name,
                workerEmail: currentUser.email,
                workerPhone: currentUser.phone,
                workerSkill: currentUser.skill,

                employerPhone: selectedJob.employerPhone,
                employerEmail: selectedJob.employerEmail,

                jobTitle: selectedJob.title,
                businessName: selectedJob.businessName,

                status: result.status,
                appliedDate: new Date().toLocaleDateString()

            };

            // Save Application in LocalStorage

            applications.push(newApplication);

            localStorage.setItem(
                "workConnectApplications",
                JSON.stringify(applications)
            );

            showNotification(
                "Your application has been submitted successfully!",
                "success"
            );

        } catch (error) {

            showNotification(
                "Cannot connect to server. Please try again.",
                "error"
            );

            console.error("Application Error:", error);

        }

    });

}

// Custom Notification Function

function showNotification(message, type = "success") {

    const notification = document.createElement("div");

    notification.className = `custom-notification ${type}`;

    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(function() {
        notification.remove();
    }, 3000);

}




// Step 10.2 - Display and Filter Worker Applications

const employerApplicationsContainer = document.getElementById("employerApplications");

const employerApplicationFilter = document.getElementById("employerApplicationFilter");

if (employerApplicationsContainer) {

    // Get logged-in employer

    const employer = JSON.parse(
        localStorage.getItem("loggedInUser")
    );

    if (employer && employer.role === "employer") {

        async function loadEmployerApplications() {

            let myApplications = [];

            // Get all jobs

            const allJobs = JSON.parse(
                localStorage.getItem("workConnectJobs")
            ) || [];

            // Get jobs belonging to this employer

            const myJobs = allJobs.filter(function(job) {

                return job.employerEmail === employer.email ||
                       job.employerPhone === employer.phone;

            });

            // Get old applications from localStorage

            const oldApplications = JSON.parse(
                localStorage.getItem("workConnectApplications")
            ) || [];

            try {

                // Fetch applications from MySQL

                for (let i = 0; i < myJobs.length; i++) {

                    const job = myJobs[i];

                    const response = await fetch(
                        `http://localhost:8080/api/applications/job/${job.id}`
                    );

                    if (!response.ok) {
                        throw new Error("Failed to load applications");
                    }

                    const applications = await response.json();

                    for (let j = 0; j < applications.length; j++) {

                        const application = applications[j];

                        // Find old application details

                        const oldApplication = oldApplications.find(function(old) {

                            return old.jobId == application.jobId &&
                                   old.workerEmail === application.workerEmail;

                        });

                        // Add application details

                        myApplications.push({

                            id: application.id,

                            jobId: application.jobId,

                            workerName: application.workerName,

                            workerEmail: application.workerEmail,

                            workerPhone: oldApplication
                                ? oldApplication.workerPhone
                                : "Not available",

                            workerSkill: oldApplication
                                ? oldApplication.workerSkill
                                : "Not available",

                            jobTitle: job.title,

                            appliedDate: oldApplication
                                ? oldApplication.appliedDate
                                : "Not available",

                            status: application.status

                        });

                    }

                }

                // Update localStorage

const otherApplications = oldApplications.filter(function(application) {

    return application.employerEmail !== employer.email &&
           application.employerPhone !== employer.phone;

});

// Remove duplicate backend applications

const uniqueApplications = [];

myApplications.forEach(function(application) {

    const alreadyExists = uniqueApplications.some(function(existing) {

        return Number(existing.id) === Number(application.id);

    });

    if (!alreadyExists) {
        uniqueApplications.push(application);
    }

});

const updatedApplications =
    otherApplications.concat(uniqueApplications);

                localStorage.setItem(
                    "workConnectApplications",
                    JSON.stringify(updatedApplications)
                );

                // Update application statistics

                document.getElementById("totalApplicationsStat").textContent =
                    myApplications.length;

                document.getElementById("totalApplications").textContent =
                    myApplications.length;

                document.getElementById("pendingApplications").textContent =
                    myApplications.filter(function(application) {
                        return application.status === "Pending";
                    }).length;

                document.getElementById("acceptedApplications").textContent =
                    myApplications.filter(function(application) {
                        return application.status === "Accepted";
                    }).length;

                document.getElementById("rejectedApplications").textContent =
                    myApplications.filter(function(application) {
                        return application.status === "Rejected";
                    }).length;

                // Function to display applications

                function displayEmployerApplications(status) {

                    employerApplicationsContainer.innerHTML = "";

                    let filteredApplications = myApplications;

                    // Filter applications by status

                    if (status !== "All") {

                        filteredApplications = myApplications.filter(function(application) {

                            return application.status === status;

                        });

                    }

                    // Check whether applications exist

                    if (filteredApplications.length === 0) {

                        if (myApplications.length === 0) {

                            employerApplicationsContainer.innerHTML = `
                                <div class="empty-state">
                                    <h3>No Applications Received Yet</h3>
                                    <p>Applications will appear here when workers apply for your jobs.</p>
                                </div>
                            `;

                        } else {

                            employerApplicationsContainer.innerHTML = `
                                <div class="empty-state">
                                    <h3>No ${status} Applications</h3>
                                    <p>There are no applications with this status.</p>
                                </div>
                            `;

                        }

                        return;
                    }

                    // Display applications

                    filteredApplications.forEach(function(application) {

                        employerApplicationsContainer.innerHTML += `

                            <div class="job-card">

                                <h3>${application.workerName}</h3>

                                <p><strong>Job:</strong> ${application.jobTitle}</p>

                                <p><strong>Email:</strong> ${application.workerEmail}</p>

                                <p><strong>Mobile:</strong> ${application.workerPhone}</p>

                                <p><strong>Skill:</strong> ${application.workerSkill}</p>

                                <p><strong>Applied Date:</strong> ${application.appliedDate}</p>

                                <p><strong>Status:</strong> ${application.status}</p>

                                <div class="application-actions">

                                    <button class="accept-btn" data-id="${application.id}">
                                        Accept
                                    </button>

                                    <button class="reject-btn" data-id="${application.id}">
                                        Reject
                                    </button>

                                </div>

                            </div>

                        `;

                    });

                }

                // Display all applications initially

                displayEmployerApplications("All");

                // Filter applications when dropdown changes

                if (employerApplicationFilter) {

                    employerApplicationFilter.addEventListener("change", function() {

                        displayEmployerApplications(this.value);

                    });

                }

            } catch (error) {

                console.error("Error loading applications:", error);

                employerApplicationsContainer.innerHTML = `
                    <div class="empty-state">
                        <h3>Unable to Load Applications</h3>
                        <p>Please try again.</p>
                    </div>
                `;

            }

        }

        loadEmployerApplications();

    }

}

// ==========================================
// STEP 10.4 - ACCEPT AND REJECT APPLICATIONS
// ==========================================

// Prevent multiple clicks while updating
const processingApplications = new Set();

if (employerApplicationsContainer) {

    employerApplicationsContainer.addEventListener("click", function(event) {

        const button = event.target.closest("button");

        if (!button) {
            return;
        }

        const applicationId = Number(button.dataset.id);

        // Check Accept button
        if (button.classList.contains("accept-btn")) {

            updateApplicationStatus(applicationId, "Accepted");

        }

        // Check Reject button
        else if (button.classList.contains("reject-btn")) {

            updateApplicationStatus(applicationId, "Rejected");

        }

    });

}


// ==========================================
// UPDATE APPLICATION STATUS AND NOTIFICATIONS
// ==========================================

async function updateApplicationStatus(applicationId, newStatus) {

    const id = Number(applicationId);

    // Prevent repeated clicks
    if (processingApplications.has(id)) {
        return;
    }

    processingApplications.add(id);

    try {

        let applications = JSON.parse(
            localStorage.getItem("workConnectApplications")
        ) || [];

        const application = applications.find(function(app) {

            return Number(app.id) === id;

        });

        if (!application) {

            showNotification("Application not found!", "error");
            return;

        }

        // Prevent duplicate status updates
        if (application.status === newStatus) {

            showNotification(
                "Application is already " + newStatus + "!",
                "error"
            );

            return;

        }

        // Update status in backend
        const response = await fetch(
            `http://localhost:8080/api/applications/${id}/status`,
            {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    status: newStatus
                })

            }
        );

        if (!response.ok) {

            showNotification(
                "Failed to update application!",
                "error"
            );

            return;

        }

        // Update application status in localStorage
        application.status = newStatus;

        localStorage.setItem(
            "workConnectApplications",
            JSON.stringify(applications)
        );


        // ==========================================
        // CREATE WORKER NOTIFICATION
        // ==========================================

        let notifications = JSON.parse(
            localStorage.getItem("workConnectNotifications")
        ) || [];

        // Remove previous notification for this application
        notifications = notifications.filter(function(notification) {

            return Number(notification.applicationId) !== id;

        });

        // Add one notification
        notifications.push({

            workerPhone: application.workerPhone,
            workerEmail: application.workerEmail,
            applicationId: id,

            message: `Your application for ${application.jobTitle} has been ${newStatus}.`,

            status: newStatus,
            date: new Date().toLocaleString(),
            read: false

        });

        // Save notifications
        localStorage.setItem(
            "workConnectNotifications",
            JSON.stringify(notifications)
        );


        // ==========================================
        // SUCCESS MESSAGE
        // ==========================================

        showNotification(
            "Application " + newStatus + " successfully!",
            "success"
        );

        // Refresh dashboard
        setTimeout(function() {

            window.location.reload();

        }, 1000);

    }

    catch (error) {

        console.error("Status Update Error:", error);

        showNotification(
            "Cannot connect to backend. Please check the server!",
            "error"
        );

    }

    finally {

        processingApplications.delete(id);

    }

}

// Step 14.3 - Display Complete Job Details

const jobDetailsContainer = document.getElementById("jobDetails");

if (jobDetailsContainer) {

    // Get Job ID from URL
    const urlParams = new URLSearchParams(window.location.search);

    const jobId = urlParams.get("jobId");

    // Get Jobs from localStorage
    const jobs = JSON.parse(localStorage.getItem("workConnectJobs")) || [];

    // Find Selected Job
    const selectedJob = jobs.find(function(job) {
        return String(job.id) === jobId;
    });

    if (selectedJob) {

        jobDetailsContainer.innerHTML = `

            <span class="job-category">${selectedJob.category}</span>

            <h2>${selectedJob.title}</h2>

            <p><strong>Job Description:</strong></p>
            <p>${selectedJob.description}</p>

            <p><strong>📍 Location:</strong> ${selectedJob.location}</p>

            <p><strong>💰 Salary:</strong> ₹${selectedJob.salary} / Day</p>

            <p><strong>👥 Workers Required:</strong> ${selectedJob.workers}</p>

            <p><strong>🏢 Business Name:</strong> ${selectedJob.businessName}</p>

            <p><strong>Employer Name:</strong> ${selectedJob.employerName}</p>

            <p><strong>Posted Date:</strong> ${selectedJob.postedDate}</p>

            <p><strong>Job Status:</strong> ${selectedJob.status}</p>

            <button class="apply-btn" id="detailsApplyBtn" data-job-id="${selectedJob.id}">Apply Now</button>

        `;

        // Apply for Job from Details Page

const detailsApplyBtn = document.getElementById("detailsApplyBtn");

if (detailsApplyBtn) {

    detailsApplyBtn.addEventListener("click", function() {

        // Check logged-in user
        if (!currentUser || currentUser.role !== "worker") {

            showNotification("Please log in as a worker to apply.", "error");

            return;
        }

        // Get existing applications
        const applications = JSON.parse(
            localStorage.getItem("workConnectApplications")
        ) || [];

        // Prevent duplicate applications
        const alreadyApplied = applications.some(function(application) {

            return application.jobId === selectedJob.id &&
                   application.workerPhone === currentUser.phone;

        });

        if (alreadyApplied) {

            showNotification("You have already applied for this job!", "error");

            return;
        }

        // Create new application
        const newApplication = {

            id: Date.now(),
            jobId: selectedJob.id,
            workerName: currentUser.name,
            workerPhone: currentUser.phone,
            workerSkill: currentUser.skill,
            employerPhone: selectedJob.employerPhone,
            jobTitle: selectedJob.title,
            businessName: selectedJob.businessName,
            status: "Pending",
            appliedDate: new Date().toLocaleDateString()

        };

        // Save application
        applications.push(newApplication);

        localStorage.setItem(
            "workConnectApplications",
            JSON.stringify(applications)
        );

        showNotification("Application submitted successfully!", "success");

    });

}

    } else {

        jobDetailsContainer.innerHTML = `
            <h3>Job Not Found!</h3>
            <p>This job may have been removed or does not exist.</p>
        `;

    }

}

// Step 17.2 - View Applications for Specific Job

if (employerJobsContainer && employerApplicationsContainer) {

    employerJobsContainer.addEventListener("click", function(event) {

        if (event.target.classList.contains("view-applications-btn")) {

            const jobId = Number(event.target.dataset.jobId);

            // Get logged-in employer

            const employer = JSON.parse(
                localStorage.getItem("loggedInUser")
            );

            // Get all applications

            const applications = JSON.parse(
                localStorage.getItem("workConnectApplications")
            ) || [];

            // Filter applications for selected job

            const jobApplications = applications.filter(function(application) {

                return application.jobId === jobId &&
                       application.employerPhone === employer.phone;

            });

            // Display applications

            employerApplicationsContainer.innerHTML = "";

            if (jobApplications.length === 0) {

                employerApplicationsContainer.innerHTML =
                    "<p>No applications received for this job yet.</p>";

            } else {

                jobApplications.forEach(function(application) {

                    employerApplicationsContainer.innerHTML += `

                        <div class="job-card">

                            <h3>${application.workerName}</h3>

                            <p><strong>Job:</strong> ${application.jobTitle}</p>

                            <p><strong>Mobile:</strong> ${application.workerPhone}</p>

                            <p><strong>Skill:</strong> ${application.workerSkill}</p>

                            <p><strong>Applied Date:</strong> ${application.appliedDate}</p>

                            <p><strong>Status:</strong> ${application.status}</p>

                            <div class="application-actions">

                                <button class="accept-btn" data-id="${application.id}">
                                    Accept
                                </button>

                                <button class="reject-btn" data-id="${application.id}">
                                    Reject
                                </button>

                            </div>

                        </div>

                    `;

                });

            }

            // Scroll to applications section

            employerApplicationsContainer.scrollIntoView({
                behavior: "smooth"
            });

        }

    });

}

// Step 20.4 - Display Worker Notifications

const workerNotificationContainer =
    document.getElementById("workerNotifications");

if (workerNotificationContainer) {

    // Get logged-in worker

    const loggedInWorkerForNotifications = JSON.parse(
        localStorage.getItem("loggedInUser")
    );

    if (
        loggedInWorkerForNotifications &&
        loggedInWorkerForNotifications.role === "worker"
    ) {

        // Get all notifications

        const notifications = JSON.parse(
            localStorage.getItem("workConnectNotifications")
        ) || [];

        // Filter notifications for logged-in worker

        const workerNotifications = notifications.filter(function(notification) {
            return notification.workerPhone ===
                loggedInWorkerForNotifications.phone;
        });

        // Calculate unread notifications

        const unreadCount = workerNotifications.filter(function(notification) {
            return notification.read === false;
        }).length;

        // Update Sidebar Notification Badge

const notificationBadge = document.getElementById("notificationBadge");

if (notificationBadge) {

    if (unreadCount > 0) {

        notificationBadge.textContent = unreadCount;
        notificationBadge.classList.remove("hidden");

    } else {

        notificationBadge.classList.add("hidden");

    }

}

        // Display unread count

        document.getElementById("unreadNotificationCount").textContent =
            `(${unreadCount})`;

        // Mark worker notifications as read

        workerNotifications.forEach(function(notification) {

            notification.read = true;

        });

        // Save updated notifications

        localStorage.setItem(
            "workConnectNotifications",
            JSON.stringify(notifications)
        );

        workerNotificationContainer.innerHTML = "";

        // Check notifications

        if (workerNotifications.length === 0) {

            workerNotificationContainer.innerHTML = `
                <div class="empty-state">
                <h3>You're All Caught Up!</h3>
                <p>No notifications right now.</p>
                </div>
            `;

       } else {

            workerNotifications.forEach(function(notification) {

    workerNotificationContainer.innerHTML += `

        <div class="notification-card ${notification.read ? "read-notification" : "unread-notification"}">

            <h3>🔔 Application Update</h3>

            <p>${notification.message}</p>

            <p><strong>Date:</strong> ${notification.date}</p>

            <p><strong>Status:</strong> ${notification.status}</p>

            <span class="notification-label">
                ${notification.read ? "Read" : "Unread"}
            </span>

        </div>

    `;

});

        }

    }

}

// Worker Sidebar Active Link

const workerSidebarLinks22 = document.querySelectorAll(
    ".sidebar ul li a"
);

if (
    workerSidebarLinks22.length > 0 &&
    document.getElementById("dashboardSection")
) {

    workerSidebarLinks22.forEach(function (link) {

        link.addEventListener("click", function () {

            document.querySelectorAll(".sidebar ul li").forEach(function (item) {
                item.classList.remove("active");
            });

            link.parentElement.classList.add("active");

        });

    });

}