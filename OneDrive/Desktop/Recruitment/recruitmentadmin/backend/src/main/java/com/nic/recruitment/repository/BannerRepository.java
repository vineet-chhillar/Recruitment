package com.nic.recruitment.repository;

import com.nic.recruitment.dto.BannerDto;
import com.nic.recruitment.dto.BannerRequest;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public class BannerRepository {

    private final NamedParameterJdbcTemplate jdbc;

    public BannerRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private final RowMapper<BannerDto> bannerRowMapper =
        (rs, rowNum) -> mapBanner(rs);

    private BannerDto mapBanner(ResultSet rs) throws SQLException {

        return new BannerDto(
            rs.getLong("id"),
            rs.getString("message_en"),
            rs.getString("message_hi"),
            rs.getString("link_url"),
            rs.getObject("publication_date", LocalDate.class),
            rs.getObject("publication_end_date", LocalDate.class),
            rs.getBoolean("is_active"),
            rs.getInt("display_order"),
            rs.getString("created_by"),
            rs.getTimestamp("created_at") != null
                ? rs.getTimestamp("created_at").toLocalDateTime()
                : null,
            rs.getString("updated_by"),
            rs.getTimestamp("updated_at") != null
                ? rs.getTimestamp("updated_at").toLocalDateTime()
                : null
        );
    }

    private static final String SELECT_COLUMNS = """
        SELECT
            id,
            message_en,
            message_hi,
            link_url,
            publication_date,
            publication_end_date,
            is_active,
            display_order,
            created_by,
            created_at,
            updated_by,
            updated_at
        FROM recruitment_admin.information_banner
        """;

    // Public: currently valid and active banners
    public List<BannerDto> findPublicBanners(LocalDate today) {

        String sql = SELECT_COLUMNS + """
            WHERE is_active = TRUE
              AND publication_date <= :today
              AND publication_end_date >= :today
            ORDER BY display_order ASC, id ASC
            """;

        return jdbc.query(
            sql,
            new MapSqlParameterSource("today", today),
            bannerRowMapper
        );
    }

    // Admin: all banners, including inactive and expired
    public List<BannerDto> findAllBanners() {

        String sql = SELECT_COLUMNS + """
            ORDER BY created_at DESC, id DESC
            """;

        return jdbc.query(
            sql,
            new MapSqlParameterSource(),
            bannerRowMapper
        );
    }

    public Optional<BannerDto> findById(Long id) {

        String sql = SELECT_COLUMNS + """
            WHERE id = :id
            """;

        List<BannerDto> result = jdbc.query(
            sql,
            new MapSqlParameterSource("id", id),
            bannerRowMapper
        );

        return result.stream().findFirst();
    }

    // Insert banner
    public Long insertBanner(
        BannerRequest request,
        String empCode,
        boolean isActive,
        int displayOrder
    ) {

        String sql = """
            INSERT INTO recruitment_admin.information_banner
            (
                message_en,
                message_hi,
                link_url,
                publication_date,
                publication_end_date,
                is_active,
                display_order,
                created_by,
                created_at
            )
            VALUES
            (
                :messageEn,
                :messageHi,
                :linkUrl,
                :publicationDate,
                :publicationEndDate,
                :isActive,
                :displayOrder,
                :createdBy,
                CURRENT_TIMESTAMP
            )
            """;

        MapSqlParameterSource params = new MapSqlParameterSource()
            .addValue("messageEn", request.messageEn().trim())
            .addValue("messageHi", blankToNull(request.messageHi()))
            .addValue("linkUrl", blankToNull(request.linkUrl()))
            .addValue("publicationDate", request.publicationDate())
            .addValue("publicationEndDate", request.publicationEndDate())
            .addValue("isActive", isActive)
            .addValue("displayOrder", displayOrder)
            .addValue("createdBy", empCode);

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbc.update(
            sql,
            params,
            keyHolder,
            new String[]{"id"}
        );

        if (keyHolder.getKey() == null) {
            throw new IllegalStateException(
                "Unable to retrieve the generated banner ID."
            );
        }

        return keyHolder.getKey().longValue();
    }

    // Update banner
    public int updateBanner(
        Long id,
        BannerRequest request,
        String empCode,
        boolean isActive,
        int displayOrder
    ) {

        String sql = """
            UPDATE recruitment_admin.information_banner
            SET
                message_en = :messageEn,
                message_hi = :messageHi,
                link_url = :linkUrl,
                publication_date = :publicationDate,
                publication_end_date = :publicationEndDate,
                is_active = :isActive,
                display_order = :displayOrder,
                updated_by = :updatedBy,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = :id
            """;

        MapSqlParameterSource params = new MapSqlParameterSource()
            .addValue("id", id)
            .addValue("messageEn", request.messageEn().trim())
            .addValue("messageHi", blankToNull(request.messageHi()))
            .addValue("linkUrl", blankToNull(request.linkUrl()))
            .addValue("publicationDate", request.publicationDate())
            .addValue("publicationEndDate", request.publicationEndDate())
            .addValue("isActive", isActive)
            .addValue("displayOrder", displayOrder)
            .addValue("updatedBy", empCode);

        return jdbc.update(sql, params);
    }

    // Audit log
    public void insertAudit(
        String empCode,
        String action,
        Long bannerId,
        String oldData,
        String newData
    ) {

        String sql = """
            INSERT INTO recruitment_admin.admin_audit_log
            (
                emp_code,
                action,
                entity_type,
                entity_id,
                old_data,
                new_data,
                created_at
            )
            VALUES
            (
                :empCode,
                :action,
                'INFORMATION_BANNER',
                :entityId,
                CAST(:oldData AS jsonb),
                CAST(:newData AS jsonb),
                CURRENT_TIMESTAMP
            )
            """;

        MapSqlParameterSource params = new MapSqlParameterSource()
            .addValue("empCode", empCode)
            .addValue("action", action)
            .addValue("entityId", bannerId)
            .addValue("oldData", oldData)
            .addValue("newData", newData);

        jdbc.update(sql, params);
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank()
            ? null
            : value.trim();
    }
    public Optional<BannerDto> findByIdForUpdate(Long id) {

    String sql = SELECT_COLUMNS + """
        WHERE id = :id
        FOR UPDATE
        """;

    List<BannerDto> result = jdbc.query(
        sql,
        new MapSqlParameterSource("id", id),
        bannerRowMapper
    );

    return result.stream().findFirst();
}
}