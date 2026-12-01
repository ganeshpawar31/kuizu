package com.kuizu.controller;

import com.kuizu.dto.ExamDetailsDto;
import com.kuizu.entity.Exam;
import com.kuizu.service.ExamService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/exam")
public class ExamController {

    @Autowired
    private ExamService examService;

    @PostMapping("/create")
    public ResponseEntity<Exam> createExam(@RequestBody Exam exam) {
        Exam createdExam = examService.createExam(exam);
        return ResponseEntity.ok(createdExam);
    }

    @GetMapping("/{uniqueLink}")
    public ResponseEntity<?> getExam(@PathVariable String uniqueLink) {
        ExamDetailsDto examDetails = examService.getExamDetails(uniqueLink);
        if (examDetails != null) {
            return ResponseEntity.ok(examDetails);
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/all")
    public ResponseEntity<java.util.List<com.kuizu.dto.ExamSummaryDto>> getAllExams() {
        return ResponseEntity.ok(examService.getAllExams());
    }
}
