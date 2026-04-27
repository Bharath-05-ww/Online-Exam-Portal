package com.example.demo.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Model.Question;

public interface QuestionRepository extends JpaRepository<Question, Long> {

	List<Question> findByExam_Id(Long examId);

}
