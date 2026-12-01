package WorkConnect.service;

import WorkConnect.entity.User;
import WorkConnect.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public User registerUser(User user) {

    // Check whether email already exists
    if (userRepository.existsByEmail(user.getEmail())) {
        throw new IllegalArgumentException("Email already registered");
    }

    // Encrypt password using BCrypt
    user.setPassword(passwordEncoder.encode(user.getPassword()));

    return userRepository.save(user);
}


    public User loginUser(String email, String password) {

    User user = userRepository.findByEmail(email);

    if (user != null && passwordEncoder.matches(password, user.getPassword())) {

        return user;
    }

    return null;
}

}