
package com.nic.recruitment.repository;

import com.nic.recruitment.dto.CategoryMasterDto;
import com.nic.recruitment.dto.LinkMasterDto;

import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class MasterDataRepository {

    private final NamedParameterJdbcTemplate jdbcTemplate;

    public MasterDataRepository(
            NamedParameterJdbcTemplate jdbcTemplate) {

        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * Fetch all recruitment categories.
     */
    public List<CategoryMasterDto> getCategories() {

        String sql = """
            SELECT
                id,
                category_name
            FROM recruitmentadmin.recruitment_category_master
            ORDER BY id
            """;

        return jdbcTemplate.query(
            sql,
            Map.of(),
            (rs, rowNum) -> new CategoryMasterDto(
                rs.getLong("id"),
                rs.getString("category_name")
            )
        );
    }

    /**
     * Fetch all recruitment link master URLs.
     */
    public List<LinkMasterDto> getLinks() {

        String sql = """
            SELECT
                id,
                link_url
            FROM recruitmentadmin.recruitment_link_master
            ORDER BY id
            """;

        return jdbcTemplate.query(
            sql,
            Map.of(),
            (rs, rowNum) -> new LinkMasterDto(
                rs.getLong("id"),
                rs.getString("link_url")
            )
        );
    }
}
