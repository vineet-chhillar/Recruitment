
package com.nic.recruitment.repository;

import com.nic.recruitment.dto.NoticeDto;
import com.nic.recruitment.dto.NoticeLinkDto;
import com.nic.recruitment.dto.NoticeRequest;


import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;

import java.sql.Types;
import com.nic.recruitment.dto.LinkDetailsDto;


@Repository
public class NoticeRepository {

    private final NamedParameterJdbcTemplate jdbcTemplate;

    public NoticeRepository(
            NamedParameterJdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<NoticeDto> findVisibleNotices() {

    String sql = """
        SELECT
            id,
            advertisement_no,
            title_hi,
            title_en,
            categories::text AS categories,
            publication_date,
            publication_end_date,
            is_active
        FROM recruitment_admin.recruitment_notice
        WHERE is_active = TRUE
        AND publication_date <= CURRENT_DATE
AND (
    publication_end_date IS NULL
    OR publication_end_date >= CURRENT_DATE
)
        ORDER BY publication_date DESC, id DESC
        """;

    return jdbcTemplate.getJdbcTemplate().query(sql, (rs, rowNum) ->
        new NoticeDto(
            rs.getLong("id"),
            rs.getString("advertisement_no"),
            rs.getString("title_hi"),
            rs.getString("title_en"),
            rs.getString("categories"),
            rs.getObject("publication_date", LocalDate.class),
            rs.getObject("publication_end_date", LocalDate.class),
            rs.getBoolean("is_active"),
            List.of()
        )
    );
}
public List<NoticeDto> findAllNoticesForAdmin() {

    String sql = """
        SELECT
            id,
            advertisement_no,
            title_hi,
            title_en,
            categories::text AS categories,
            publication_date,
            publication_end_date,
            is_active
        FROM recruitment_admin.recruitment_notice
        WHERE is_active = TRUE
        ORDER BY publication_date DESC, id DESC
        """;

    return jdbcTemplate.getJdbcTemplate().query(sql, (rs, rowNum) ->
        new NoticeDto(
            rs.getLong("id"),
            rs.getString("advertisement_no"),
            rs.getString("title_hi"),
            rs.getString("title_en"),
            rs.getString("categories"),
            rs.getObject("publication_date", LocalDate.class),
            rs.getObject("publication_end_date", LocalDate.class),
            rs.getBoolean("is_active"),
            List.of()
        )
    );
}
    public List<NoticeLinkDto> findVisibleLinks(List<Long> noticeIds) {

        if (noticeIds == null || noticeIds.isEmpty()) {
            return List.of();
        }

        String sql = """
            SELECT
                id,
                notice_id,
                label_hi,
                label_en,
                href,
                link_type,
                publication_date,
                publication_end_date
            FROM recruitment_admin.recruitment_link
            WHERE notice_id IN (:noticeIds)
              AND is_active = TRUE
              AND publication_date <= CURRENT_DATE
AND (
    publication_end_date IS NULL
    OR publication_end_date >= CURRENT_DATE
)
            ORDER BY id
            """;


            //AND (
                    //publication_date IS NULL
                  //  OR publication_date <= CURRENT_DATE
                //  )
              //AND (
                    //publication_end_date IS NULL
                    //OR publication_end_date >= CURRENT_DATE
                  //)
        MapSqlParameterSource parameters =
            new MapSqlParameterSource("noticeIds", noticeIds);

        return jdbcTemplate.query(sql, parameters, (rs, rowNum) ->
            new NoticeLinkDto(
                rs.getLong("id"),
                rs.getLong("notice_id"),
                rs.getString("label_hi"),
                rs.getString("label_en"),
                rs.getString("href"),
                rs.getString("link_type"),
                rs.getObject("publication_date", LocalDate.class),
                rs.getObject("publication_end_date", LocalDate.class)
            )
        );
    }
    public boolean existsAdvertisementNo(
        String advertisementNo,
        Long excludeNoticeId) {

    String sql = """
        SELECT EXISTS (
            SELECT 1
            FROM recruitment_admin.recruitment_notice
            WHERE LOWER(BTRIM(advertisement_no)) =
                  LOWER(BTRIM(:advertisementNo))
              AND (
            CAST(:excludeNoticeId AS BIGINT) IS NULL
            OR id <> :excludeNoticeId
          )
        )
        """;

    MapSqlParameterSource parameters =
        new MapSqlParameterSource()
            .addValue("advertisementNo", advertisementNo)
            .addValue("excludeNoticeId", excludeNoticeId, Types.BIGINT);

    Boolean exists = jdbcTemplate.queryForObject(
        sql,
        parameters,
        Boolean.class
    );

    return Boolean.TRUE.equals(exists);
}

    public Long insertNotice(
        NoticeRequest request,
        String empCode) {

    String sql = """
        INSERT INTO recruitment_admin.recruitment_notice
        (
            advertisement_no,
            title_hi,
            title_en,
            categories,
            publication_date,
            publication_end_date,
            is_active,
            created_by,
            created_at
        )
        VALUES
        (
            :advertisementNo,
            :titleHi,
            :titleEn,
            CAST(:categories AS jsonb),
            :publicationDate,
            :publicationEndDate,
            TRUE,
            :empCode,
            CURRENT_TIMESTAMP
        )
        """;

    MapSqlParameterSource parameters =
        new MapSqlParameterSource()
            .addValue("advertisementNo", request.advertisementNo().trim())
            .addValue("titleHi", request.titleHi())
            .addValue("titleEn", request.titleEn())
            .addValue(
                "categories",
                request.categories() == null
                    ? null
                    : request.categories().toString()
            )
            .addValue("publicationDate", request.publicationDate())
            .addValue("publicationEndDate", request.publicationEndDate())
            .addValue("empCode", empCode);

    KeyHolder keyHolder = new GeneratedKeyHolder();

    jdbcTemplate.update(
        sql,
        parameters,
        keyHolder,
        new String[]{"id"}
    );

    if (keyHolder.getKey() == null) {
        throw new IllegalStateException(
            "Unable to retrieve the newly created notice ID."
        );
    }

    return keyHolder.getKey().longValue();
}


public void insertNoticeAudit(
        Long noticeId,
        NoticeRequest request,
        String empCode) {

    String sql = """
        INSERT INTO recruitment_admin.admin_audit_log
        (
            emp_code,
            action,
            entity_type,
            entity_id,
            new_data,
            created_at
        )
        VALUES
        (
            :empCode,
            'NOTICE_ADD',
            'NOTICE',
            :noticeId,
            jsonb_build_object(
                'advertisementNo', :advertisementNo,
                'titleHi', :titleHi,
                'titleEn', :titleEn,
                
                'categories', CAST(:categories AS jsonb),
                'publicationDate', :publicationDate,
                'publicationEndDate', :publicationEndDate
            ),
            CURRENT_TIMESTAMP
        )
        """;

    MapSqlParameterSource parameters =
        new MapSqlParameterSource()
            .addValue("empCode", empCode)
            .addValue("noticeId", noticeId)
            .addValue("advertisementNo", request.advertisementNo().trim())
            .addValue("titleHi", request.titleHi())
            .addValue("titleEn", request.titleEn())
            
            .addValue(
                "categories",
                request.categories() == null
                    ? null
                    : request.categories().toString()
            )
            .addValue("publicationDate", request.publicationDate())
            .addValue("publicationEndDate", request.publicationEndDate());

    jdbcTemplate.update(sql, parameters);
}
public String findNoticeForUpdate(Long noticeId) {

    String sql = """
        SELECT
            jsonb_build_object(
                'advertisementNo', advertisement_no,
                'titleHi', title_hi,
                'titleEn', title_en,
                'categories', categories,
                'publicationDate', publication_date,
                'publicationEndDate', publication_end_date,
                'isActive', is_active
            )::text AS old_data
        FROM recruitment_admin.recruitment_notice
        WHERE id = :noticeId
        FOR UPDATE
        """;

    MapSqlParameterSource parameters =
        new MapSqlParameterSource("noticeId", noticeId);

    List<String> results = jdbcTemplate.query(
        sql,
        parameters,
        (rs, rowNum) -> rs.getString("old_data")
    );

    return results.isEmpty() ? null : results.get(0);
}


public int updateNotice(
        Long noticeId,
        NoticeRequest request,
        String empCode) {

    String sql = """
        UPDATE recruitment_admin.recruitment_notice
        SET
            advertisement_no = :advertisementNo,
            title_hi = :titleHi,
            title_en = :titleEn,
            categories = CAST(:categories AS jsonb),
            publication_date = :publicationDate,
            publication_end_date = :publicationEndDate,
            is_active = :isActive,
            updated_by = :updatedBy,
            updated_at = CURRENT_TIMESTAMP
            
        WHERE id = :noticeId
        """;

    MapSqlParameterSource parameters =
        new MapSqlParameterSource()
            .addValue("noticeId", noticeId)
            .addValue("advertisementNo", request.advertisementNo().trim())
            .addValue("titleHi", request.titleHi())
            .addValue("titleEn", request.titleEn())
            
            .addValue(
                "categories",
                request.categories() == null
                    ? null
                    : request.categories().toString()
            )
            .addValue("publicationDate", request.publicationDate())
            .addValue("publicationEndDate", request.publicationEndDate())
            .addValue("isActive", request.isActive())
            .addValue("updatedBy", empCode);

    return jdbcTemplate.update(sql, parameters);
}


public void insertNoticeUpdateAudit(
        Long noticeId,
        String oldData,
        NoticeRequest request,
        String empCode) {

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
            'NOTICE_UPDATE',
            'NOTICE',
            :noticeId,
            CAST(:oldData AS jsonb),
            jsonb_build_object(
                'advertisementNo', :advertisementNo,
                'titleHi', :titleHi,
                'titleEn', :titleEn,
                'categories', CAST(:categories AS jsonb),
                'publicationDate', :publicationDate,
                'publicationEndDate', :publicationEndDate,
                'isActive', :isActive
            ),
            CURRENT_TIMESTAMP
        )
        """;

    MapSqlParameterSource parameters =
        new MapSqlParameterSource()
            .addValue("empCode", empCode)
            .addValue("noticeId", noticeId)
            .addValue("oldData", oldData)
            .addValue("advertisementNo", request.advertisementNo().trim())
            .addValue("titleHi", request.titleHi())
            .addValue("titleEn", request.titleEn())
            .addValue(
                "categories",
                request.categories() == null
                    ? null
                    : request.categories().toString()
            )
            .addValue("publicationDate", request.publicationDate())
            .addValue("publicationEndDate", request.publicationEndDate())
             .addValue("isActive", request.isActive());  
    jdbcTemplate.update(sql, parameters);
}
public List<NoticeLinkDto> findAllLinksForAdmin(Long noticeId) {

    String sql = """
        SELECT
            id,
            notice_id,
            label_hi,
            label_en,
            href,
            link_type,
            publication_date,
            publication_end_date
        FROM recruitment_admin.recruitment_link
        WHERE notice_id = :noticeId
        ORDER BY id DESC
        """;

    return jdbcTemplate.query(
        sql,
        new MapSqlParameterSource("noticeId", noticeId),
        (rs, rowNum) -> new NoticeLinkDto(
            rs.getLong("id"),
            rs.getLong("notice_id"),
            rs.getString("label_hi"),
            rs.getString("label_en"),
            rs.getString("href"),
            rs.getString("link_type"),
            rs.getObject("publication_date", LocalDate.class),
            rs.getObject("publication_end_date", LocalDate.class)
        )
    );
}
public List<NoticeLinkDto> findAllLinksForAdmin(List<Long> noticeIds) {

    if (noticeIds == null || noticeIds.isEmpty()) {
        return List.of();
    }

    String sql = """
        SELECT
            id,
            notice_id,
            label_hi,
            label_en,
            href,
            link_type,
            publication_date,
            publication_end_date
        FROM recruitment_admin.recruitment_link
        WHERE notice_id IN (:noticeIds)
        ORDER BY notice_id, id DESC
        """;

    MapSqlParameterSource parameters =
        new MapSqlParameterSource("noticeIds", noticeIds);


        
    return jdbcTemplate.query(sql, parameters, (rs, rowNum) ->
        new NoticeLinkDto(
            rs.getLong("id"),
            rs.getLong("notice_id"),
            rs.getString("label_hi"),
            rs.getString("label_en"),
            rs.getString("href"),
            rs.getString("link_type"),
            rs.getObject("publication_date", LocalDate.class),
            rs.getObject("publication_end_date", LocalDate.class)
        )
    );
}
public List<NoticeLinkDto> findAllExternalLinks() {

    String sql = """
        SELECT
            id,
            notice_id,
            label_hi,
            label_en,
            href,
            link_type,
            publication_date,
            publication_end_date
        FROM recruitment_admin.recruitment_link
        WHERE link_type = 'external'
        ORDER BY label_en, id
        """;

    return jdbcTemplate.getJdbcTemplate().query(
        sql,
        (rs, rowNum) -> new NoticeLinkDto(
            rs.getLong("id"),
            rs.getLong("notice_id"),
            rs.getString("label_hi"),
            rs.getString("label_en"),
            rs.getString("href"),
            rs.getString("link_type"),
            rs.getObject("publication_date", LocalDate.class),
            rs.getObject("publication_end_date", LocalDate.class)
        )
    );
}
public LinkDetailsDto findLinkForUpdate(Long linkId) {

    String sql = """
        SELECT
            id,
            notice_id,
            label_hi,
            label_en,
            href,
            link_type,
            publication_date,
            publication_end_date,
            is_active,
            jsonb_build_object(
                'id', id,
                'noticeId', notice_id,
                'labelHi', label_hi,
                'labelEn', label_en,
                'href', href,
                'linkType', link_type,
                'publicationDate', publication_date,
                'publicationEndDate', publication_end_date,
                'isActive', is_active
            )::text AS old_data
        FROM recruitment_admin.recruitment_link
        WHERE id = :linkId
        FOR UPDATE
        """;

    List<LinkDetailsDto> result = jdbcTemplate.query(
        sql,
        new MapSqlParameterSource("linkId", linkId),
        (rs, rowNum) -> new LinkDetailsDto(
            rs.getLong("id"),
            rs.getLong("notice_id"),
            rs.getString("label_hi"),
            rs.getString("label_en"),
            rs.getString("href"),
            rs.getString("link_type"),
            rs.getObject("publication_date", LocalDate.class),
            rs.getObject("publication_end_date", LocalDate.class),
            rs.getBoolean("is_active"),
            rs.getString("old_data")
        )
    );

    return result.isEmpty() ? null : result.get(0);
}
public Long insertLink(
        Long noticeId,
        String labelHi,
        String labelEn,
        String href,
        String linkType,
        LocalDate publicationDate,
        LocalDate publicationEndDate,
        Boolean isActive,
        String empCode) {

    String sql = """
        INSERT INTO recruitment_admin.recruitment_link
        (
            notice_id,
            label_hi,
            label_en,
            href,
            link_type,
            publication_date,
            publication_end_date,
            is_active,
            created_by,
            created_at
        )
        VALUES
        (
            :noticeId,
            :labelHi,
            :labelEn,
            :href,
            :linkType,
            :publicationDate,
            :publicationEndDate,
            :isActive,
            :empCode,
            CURRENT_TIMESTAMP
        )
        RETURNING id
        """;

    MapSqlParameterSource parameters =
        new MapSqlParameterSource()
            .addValue("noticeId", noticeId)
            .addValue("labelHi", labelHi)
            .addValue("labelEn", labelEn)
            .addValue("href", href)
            .addValue("linkType", linkType)
            .addValue("publicationDate", publicationDate)
            .addValue("publicationEndDate", publicationEndDate)
            .addValue("isActive", isActive)
            .addValue("empCode", empCode);
            

    return jdbcTemplate.queryForObject(
        sql,
        parameters,
        Long.class
    );
}
public int updateLink(
        Long linkId,
        String labelHi,
        String labelEn,
        String href,
        LocalDate publicationDate,
        LocalDate publicationEndDate,
        Boolean isActive,
        String empCode
    ) {

    String sql = """
        UPDATE recruitment_admin.recruitment_link
        SET
            label_hi = :labelHi,
            label_en = :labelEn,
            href = :href,
            publication_date = :publicationDate,
            publication_end_date = :publicationEndDate,
            is_active = :isActive,
             updated_by = :updatedBy,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = :linkId
        """;

    MapSqlParameterSource parameters =
        new MapSqlParameterSource()
            .addValue("linkId", linkId)
            .addValue("labelHi", labelHi)
            .addValue("labelEn", labelEn)
            .addValue("href", href)
            .addValue("publicationDate", publicationDate)
            .addValue("publicationEndDate", publicationEndDate)
            .addValue("isActive", isActive)
            .addValue("updatedBy", empCode);

    return jdbcTemplate.update(sql, parameters);
}
public void insertLinkAudit(
        Long linkId,
        Long noticeId,
        String labelHi,
        String labelEn,
        String href,
        String linkType,
        LocalDate publicationDate,
        LocalDate publicationEndDate,
        Boolean isActive,
        String empCode) {

    String sql = """
        INSERT INTO recruitment_admin.admin_audit_log
        (
            emp_code,
            action,
            entity_type,
            entity_id,
            new_data,
            created_at
        )
        VALUES
        (
            :empCode,
            'LINK_ADD',
            'LINK',
            :linkId,
            jsonb_build_object(
                'noticeId', :noticeId,
                'labelHi', :labelHi,
                'labelEn', :labelEn,
                'href', :href,
                'linkType', :linkType,
                'publicationDate', :publicationDate,
                'publicationEndDate', :publicationEndDate,
                'isActive', :isActive
            ),
            CURRENT_TIMESTAMP
        )
        """;

    MapSqlParameterSource parameters =
        new MapSqlParameterSource()
            .addValue("empCode", empCode)
            .addValue("linkId", linkId)
            .addValue("noticeId", noticeId)
            .addValue("labelHi", labelHi)
            .addValue("labelEn", labelEn)
            .addValue("href", href)
            .addValue("linkType", linkType)
            .addValue("publicationDate", publicationDate)
            .addValue("publicationEndDate", publicationEndDate)
            .addValue("isActive", isActive);

    jdbcTemplate.update(sql, parameters);
}
public void insertLinkUpdateAudit(
        Long linkId,
        String oldData,
        String labelHi,
        String labelEn,
        String href,
        LocalDate publicationDate,
        LocalDate publicationEndDate,
        Boolean isActive,
        String empCode) {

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
            'LINK_UPDATE',
            'LINK',
            :linkId,
            CAST(:oldData AS jsonb),
            jsonb_build_object(
                'labelHi', :labelHi,
                'labelEn', :labelEn,
                'href', :href,
                'publicationDate', :publicationDate,
                'publicationEndDate', :publicationEndDate,
                'isActive', :isActive
            ),
            CURRENT_TIMESTAMP
        )
        """;

    MapSqlParameterSource parameters =
        new MapSqlParameterSource()
            .addValue("empCode", empCode)
            .addValue("linkId", linkId)
            .addValue("oldData", oldData)
            .addValue("labelHi", labelHi)
            .addValue("labelEn", labelEn)
            .addValue("href", href)
            .addValue("publicationDate", publicationDate)
            .addValue("publicationEndDate", publicationEndDate)
            .addValue("isActive", isActive);

    jdbcTemplate.update(sql, parameters);
}
public boolean existsNotice(Long noticeId) {

    String sql = """
        SELECT EXISTS (
            SELECT 1
            FROM recruitment_admin.recruitment_notice
            WHERE id = :noticeId
        )
        """;

    Boolean exists = jdbcTemplate.queryForObject(
        sql,
        new MapSqlParameterSource("noticeId", noticeId),
        Boolean.class
    );

    return Boolean.TRUE.equals(exists);
}
public boolean existsExternalLinkHref(String href) {

    String sql = """
        SELECT EXISTS (
            SELECT 1
            FROM recruitmentadmin.recruitment_link_master
            WHERE link_url = :href
        )
        """;

    Boolean exists = jdbcTemplate.queryForObject(
        sql,
        new MapSqlParameterSource("href", href),
        Boolean.class
    );

    return Boolean.TRUE.equals(exists);
}
}
