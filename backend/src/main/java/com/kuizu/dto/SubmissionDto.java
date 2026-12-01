package com.kuizu.dto;

import lombok.Data;
import java.util.Map;

@Data
public class SubmissionDto {
    private Long studentId;
    private Long examId;
    private Map<Long, String> answers; // questionId -> selectedOptionText
}
