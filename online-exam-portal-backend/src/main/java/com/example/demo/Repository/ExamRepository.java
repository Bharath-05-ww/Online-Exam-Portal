package com.example.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Model.Exam;

public interface ExamRepository extends JpaRepository<Exam,Long>{

}
