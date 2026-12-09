package com.nic.recruitment.controller;

import com.nic.recruitment.dto.EmployeeDto;
import com.nic.recruitment.dto.LoginRequest;
import com.nic.recruitment.dto.LoginResponse;
import com.nic.recruitment.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final SecurityContextRepository securityContextRepository;

    private final SecurityContextLogoutHandler logoutHandler =
            new SecurityContextLogoutHandler();

    public AuthController(
            AuthService authService,
            SecurityContextRepository securityContextRepository) {

        this.authService = authService;
        this.securityContextRepository = securityContextRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest loginRequest,
            HttpServletRequest request,
            HttpServletResponse response) {

        try {
            EmployeeDto employee = authService.authenticate(
                loginRequest.loginId(),
                loginRequest.password()
            );

            // Create a new session ID to protect against session fixation.
            // Create an HTTP session if one does not already exist.
request.getSession(true);

// Change the session ID for session fixation protection.
request.changeSessionId();

            Authentication authentication =
                new UsernamePasswordAuthenticationToken(
                    employee,
                    null,
                    List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
                );

            SecurityContext context =
                SecurityContextHolder.createEmptyContext();

            context.setAuthentication(authentication);
            SecurityContextHolder.setContext(context);

            // Persist authentication in the HTTP session.
            securityContextRepository.saveContext(
                context,
                request,
                response
            );

            return ResponseEntity.ok(LoginResponse.from(employee));

        } catch (RuntimeException ex) {

            SecurityContextHolder.clearContext();

            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of(
                    "message",
                    ex.getMessage() == null
                        ? "Invalid Login ID or Password."
                        : ex.getMessage()
                ));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> currentUser(Authentication authentication) {

        if (authentication == null ||
                !(authentication.getPrincipal() instanceof EmployeeDto employee)) {

            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Not authenticated."));
        }

        return ResponseEntity.ok(LoginResponse.from(employee));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication) {

        logoutHandler.logout(request, response, authentication);

        return ResponseEntity.ok(
            Map.of("message", "Logged out successfully.")
        );
    }
}