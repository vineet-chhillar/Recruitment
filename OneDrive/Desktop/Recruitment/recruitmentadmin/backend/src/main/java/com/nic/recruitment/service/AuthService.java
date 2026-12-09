package com.nic.recruitment.service;

import com.nic.recruitment.dto.EmployeeDto;
import com.nic.recruitment.repository.EmployeeRepository;
import com.nic.recruitment.repository.AllowedFunctionalRoleRepository;

import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final EmployeeRepository employeeRepository;
    private final AllowedFunctionalRoleRepository allowedFunctionalRoleRepository;

    public AuthService(
            EmployeeRepository employeeRepository,
            AllowedFunctionalRoleRepository allowedFunctionalRoleRepository) {

        this.employeeRepository = employeeRepository;
        this.allowedFunctionalRoleRepository = allowedFunctionalRoleRepository;
    }

    public EmployeeDto authenticate(String empCode, String password) {

        // Validate EmpCode
        if (empCode == null || !empCode.matches("\\d+")) {
            throw new RuntimeException("Invalid Login ID or Password.");
        }

        // Validate password
        if (password == null || !password.equals(empCode)) {
            throw new RuntimeException("Invalid Login ID or Password.");
        }

        // Fetch employee
        EmployeeDto employee = employeeRepository
                .findByEmpCode(empCode)
                .orElseThrow(() ->
                    new RuntimeException("Invalid Login ID or Password.")
                );

        // Check authorized Division + Post combinations
        boolean authorized = employee.functionalRoles()
                .stream()
                .anyMatch(role ->
                    allowedFunctionalRoleRepository.isAllowed(
                        role.divCode(),
                        role.postId()
                    )
                );

        if (!authorized) {
            throw new RuntimeException(
                "You are not authorized to access Recruitment Admin."
            );
        }

        return employee;
    }
}