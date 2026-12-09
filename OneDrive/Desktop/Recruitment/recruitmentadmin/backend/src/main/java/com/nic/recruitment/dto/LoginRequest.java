package com.nic.recruitment.dto;

public record LoginRequest(
    String loginId,
    String password
) {}