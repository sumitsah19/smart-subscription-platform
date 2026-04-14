package com.subscription.service;

import com.subscription.dto.AuthResponse;
import com.subscription.dto.ForgotPasswordRequest;
import com.subscription.dto.LoginRequest;
import com.subscription.dto.RegisterRequest;
import com.subscription.dto.ResetPasswordRequest;
import com.subscription.model.User;
import com.subscription.model.PasswordResetToken;
import com.subscription.repository.PasswordResetTokenRepository;
import com.subscription.repository.UserRepository;
import com.subscription.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@SuppressWarnings("null")
public class AuthService {

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private PasswordEncoder passwordEncoder;

        @Autowired
        private JwtUtil jwtUtil;

        @Autowired
        private AuthenticationManager authenticationManager;

        @Autowired
        private PasswordResetTokenRepository passwordResetTokenRepository;

        @Transactional
        public AuthResponse register(RegisterRequest request) {
                if (userRepository.existsByEmail(request.getEmail())) {
                        throw new RuntimeException("Email already exists");
                }

                User user = User.builder()
                                .email(request.getEmail())
                                .password(passwordEncoder.encode(request.getPassword()))
                                .fullName(request.getFullName())
                                .phone(request.getPhone())
                                .address(request.getAddress())
                                .role(User.Role.USER)
                                .active(true)
                                .build();

                user = userRepository.save(user);
                String token = jwtUtil.generateToken(user.getEmail());

                return AuthResponse.builder()
                                .token(token)
                                .id(user.getId())
                                .email(user.getEmail())
                                .fullName(user.getFullName())
                                .role(user.getRole().name())
                                .build();
        }

        public AuthResponse login(LoginRequest request) {
                authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

                User user = userRepository.findByEmail(request.getEmail())
                                .orElseThrow(() -> new RuntimeException("User not found"));

                String token = jwtUtil.generateToken(user.getEmail());

                return AuthResponse.builder()
                                .token(token)
                                .id(user.getId())
                                .email(user.getEmail())
                                .fullName(user.getFullName())
                                .role(user.getRole().name())
                                .build();
        }

        public void forgotPassword(ForgotPasswordRequest request) {
                userRepository.findByEmail(request.getEmail()).ifPresent(user -> {
                        // remove existing tokens for user
                        try {
                                passwordResetTokenRepository.deleteByUser(user);
                        } catch (Exception ignored) {
                        }

                        String token = UUID.randomUUID().toString();
                        PasswordResetToken prt = PasswordResetToken.builder()
                                        .token(token)
                                        .user(user)
                                        .expiryDate(LocalDateTime.now().plusHours(1))
                                        .build();

                        passwordResetTokenRepository.save(prt);

                        // For now we log the reset link; replace with real email sending if configured
                        String link = "http://localhost:3000/reset-password?token=" + token;
                        System.out.println("Password reset link for " + user.getEmail() + ": " + link);
                });
        }

        @Transactional
        public void resetPassword(ResetPasswordRequest request) {
                PasswordResetToken prt = passwordResetTokenRepository.findByToken(request.getToken())
                                .orElseThrow(() -> new RuntimeException("Invalid token"));

                if (prt.getExpiryDate().isBefore(LocalDateTime.now())) {
                        passwordResetTokenRepository.delete(prt);
                        throw new RuntimeException("Token expired");
                }

                User user = prt.getUser();
                user.setPassword(passwordEncoder.encode(request.getNewPassword()));
                userRepository.save(user);

                passwordResetTokenRepository.delete(prt);
        }
}
