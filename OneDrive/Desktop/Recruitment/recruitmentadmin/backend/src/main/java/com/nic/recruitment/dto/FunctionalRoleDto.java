package com.nic.recruitment.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record FunctionalRoleDto(

    @JsonProperty("post_id")
    Long postId,

    @JsonProperty("post_name")
    String postName,

    @JsonProperty("div_code")
    String divCode,

    @JsonProperty("div_name")
    String divName

) {}