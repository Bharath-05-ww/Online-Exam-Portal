package com.example.demo.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.demo.Model.Question;
import com.example.demo.Model.Result;
import com.example.demo.Model.ProctoringLog;

public interface ResultRepository extends JpaRepository<Result,Long> {
	boolean existsByStudentIdAndExamId(Long studentId, Long examId);

	@Query("SELECT r FROM Result r WHERE r.studentId = :studentId AND r.examId = :examId")
	List<Result> findByStudentIdAndExamId(@Param("studentId") Long studentId, @Param("examId") Long examId);
	
	List<Result> findByStudentId(Long studentId);
	
	List<Result> findByExamId(Long examId);
	
	List<Result> findByStudentIdAndIsPublished(Long studentId, boolean isPublished);
}
