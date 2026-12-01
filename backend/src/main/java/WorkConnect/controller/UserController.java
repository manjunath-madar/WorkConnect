package WorkConnect.controller;

import WorkConnect.entity.User;
import WorkConnect.service.UserService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    // User Registration
    @PostMapping("/register")
public ResponseEntity<?> registerUser(@RequestBody User user) {

    try {
        return ResponseEntity.ok(userService.registerUser(user));
    } 
    catch (IllegalArgumentException e) {
        return ResponseEntity.status(409).body(e.getMessage());
    }
}

    // User Login
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> request) {

        String email = request.get("email");
        String password = request.get("password");

        User user = userService.loginUser(email, password);

        if (user != null) {

            return ResponseEntity.ok(user);
        }

        return ResponseEntity.status(401).body("Invalid email or password");
    }
}