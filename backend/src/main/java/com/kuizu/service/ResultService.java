package com.kuizu.service;

import com.kuizu.dto.SubmissionDto;
import com.kuizu.entity.Exam;
import com.kuizu.entity.Question;
import com.kuizu.entity.Result;
import com.kuizu.entity.Student;
import com.kuizu.repository.ExamRepository;
import com.kuizu.repository.QuestionRepository;
import com.kuizu.repository.ResultRepository;
import com.kuizu.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ResultService {

    @Autowired
    private ResultRepository resultRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ExamRepository examRepository;

    public Result submitExam(SubmissionDto submission) {
        List<Question> questions = questionRepository.findByExamId(submission.getExamId());
        
        int score = 0;
        int totalQuestions = questions.size();
        
        for (Question q : questions) {
            String selectedOption = submission.getAnswers().get(q.getId());
            if (selectedOption != null && selectedOption.equals(q.getCorrectAnswer())) {
                score++;
            }
        }
        
        double percentage = totalQuestions > 0 ? ((double) score / totalQuestions) * 100 : 0;
        
        Student student = studentRepository.findById(submission.getStudentId()).orElseThrow();
        Exam exam = examRepository.findById(submission.getExamId()).orElseThrow();
        
        Result result = new Result();
        result.setStudent(student);
        result.setExam(exam);
        result.setScore(score);
        result.setPercentage(percentage);
        
        return resultRepository.save(result);
    }

    public List<Result> getResultsByExam(Long examId) {
        return resultRepository.findByExamId(examId);
    }
}
