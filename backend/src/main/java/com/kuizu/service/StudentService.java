package com.kuizu.service;

import com.kuizu.entity.Student;
import com.kuizu.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class StudentService {

    @Autowired
    private StudentRepository studentRepository;

    public Student registerStudent(Student student) {
        Optional<Student> existingStudent = studentRepository.findByPrn(student.getPrn());
        if (existingStudent.isPresent()) {
            return existingStudent.get();
        }
        return studentRepository.save(student);
    }
}
