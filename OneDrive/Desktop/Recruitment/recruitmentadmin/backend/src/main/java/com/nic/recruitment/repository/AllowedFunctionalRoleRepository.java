package com.nic.recruitment.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AllowedFunctionalRoleRepository {

    private final JdbcTemplate jdbcTemplate;

    public AllowedFunctionalRoleRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public boolean isAllowed(String divCode, Long postId) {

        if (divCode == null || postId == null) {
            return false;
        }

        String sql = """
            SELECT EXISTS (
                SELECT 1
                FROM recruitment_admin.allowed_functional_role
                WHERE div_code = ?
                  AND post_id = ?
                  AND is_active = TRUE
            )
            """;

        Boolean allowed = jdbcTemplate.queryForObject(
            sql,
            Boolean.class,
            divCode.trim(),
            postId
        );

        return Boolean.TRUE.equals(allowed);
    }
}