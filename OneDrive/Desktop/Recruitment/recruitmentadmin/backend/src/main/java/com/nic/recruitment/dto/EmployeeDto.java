package com.nic.recruitment.dto;

import java.util.List;

public record EmployeeDto(
    String empCode,
    String empName,
    String desgCode,
    String designation,
    List<FunctionalRoleDto> functionalRoles
) {}