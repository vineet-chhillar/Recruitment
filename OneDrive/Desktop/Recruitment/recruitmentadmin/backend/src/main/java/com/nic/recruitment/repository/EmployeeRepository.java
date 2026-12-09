package com.nic.recruitment.repository;

import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

import com.nic.recruitment.dto.EmployeeDto;
import com.nic.recruitment.dto.FunctionalRoleDto;

import org.springframework.dao.DataRetrievalFailureException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class EmployeeRepository {

    private final JdbcTemplate jdbcTemplate;
    private final JsonMapper objectMapper;

   public EmployeeRepository(
        JdbcTemplate jdbcTemplate,
        JsonMapper objectMapper) {

    this.jdbcTemplate = jdbcTemplate;
    this.objectMapper = objectMapper;
}

    private static final String EMPLOYEE_QUERY = """
        select ed.emp_code,
       emp_name empname,
       desg_code, desg_desc designation,
       coalesce(x.functional_roles, '[]'::json) as functional_roles
from public.employee_data ed
         left join (select  emp_code,
                            json_agg(json_build_object(
                                    'post_id', fd.post_id,
                                    'post_name', fp.post_name_en,
                                    'div_code', dm.div_code,
                                    'div_name', dm.div_name
                                )) as functional_roles
                    from public.functional_designation fd
                             left join public.functional_post fp on fd.post_id = fp.post_id and fd.is_active
                             left join public.div_mast dm on fd.div_code = dm.div_code
                    where fd.is_active
                    group by fd.emp_code) x on ed.emp_code = x.emp_code
where emp_status is null
          AND ed.emp_code = CAST(? AS BIGINT)
        """;

    public Optional<EmployeeDto> findByEmpCode(String empCode) {

        List<EmployeeDto> employees = jdbcTemplate.query(
            EMPLOYEE_QUERY,
            (rs, rowNum) -> {

                String functionalRolesJson =
                    rs.getString("functional_roles");

                List<FunctionalRoleDto> functionalRoles;

                try {
                    functionalRoles = objectMapper.readValue(
                        functionalRolesJson,
                        new TypeReference<List<FunctionalRoleDto>>() {}
                    );
                } catch (JacksonException ex) {
                    throw new DataRetrievalFailureException(
                        "Unable to parse employee functional roles JSON",
                        ex
                    );
                }

                return new EmployeeDto(
                    rs.getString("emp_code"),
                    rs.getString("empname"),
                    rs.getString("desg_code"),
                    rs.getString("designation"),
                    functionalRoles
                );
            },
            empCode
        );

        return employees.stream().findFirst();
    }
}