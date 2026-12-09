package com.nic.recruitment.dto;

import java.util.List;

public record LoginResponse(
    String empCode,
    String empName,
    String desgCode,
    String designation,
    List<FunctionalRoleDto> functionalRoles
) {
    public static LoginResponse from(EmployeeDto employee) {
        return new LoginResponse(
            employee.empCode(),
            employee.empName(),
            employee.desgCode(),
            employee.designation(),
            employee.functionalRoles()
        );
    }
}