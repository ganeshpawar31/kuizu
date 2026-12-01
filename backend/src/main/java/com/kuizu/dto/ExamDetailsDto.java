package com.kuizu.dto;

import com.kuizu.entity.Exam;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class ExamDetailsDto {
    private Exam exam;
    private List<QuestionDto> questions;

    @Data
    @AllArgsConstructor
    public static class QuestionDto {
        private Long id;
        private String text;
        private String type;
        private String option1;
        private String option2;
        private String option3;
        private String option4;
        private String hint;
        private List<String> rightOptions;
    }
}
