package com.example.demo.Controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Model.Exam;
import com.example.demo.Model.Result;
import com.example.demo.Model.ProctoringLog;
import com.example.demo.Service.ExamService;
import com.example.demo.dto.SubmitExamDTO;
import com.example.demo.dto.ProctoringEventDTO;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/exams")
@CrossOrigin(origins="http://localhost:5173")
public class ExamController {
	
	@Autowired
	private ExamService examservice;
	
	@GetMapping
	public ResponseEntity<List<Exam>> getAllExams(){
		return ResponseEntity.ok(examservice.getAllExams());
	}

	@GetMapping("/{id}")
	public ResponseEntity<Exam> getExamById(@PathVariable Long id) {
		return examservice.getExamById(id)
				.map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}
	
	@PostMapping
	public ResponseEntity<Exam> createExam(@RequestBody Exam exam){
		Exam savedExam = examservice.createExam(exam);
		return ResponseEntity.ok(savedExam);
	}
	
	@PostMapping("/submit")
	public ResponseEntity<?> submitExam(@RequestBody SubmitExamDTO submitExamdto){
		return ResponseEntity.ok(examservice.submitExam(submitExamdto));
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteExam(@PathVariable Long id){
		examservice.deleteExam(id);
		return ResponseEntity.ok("Exam Deleted Successfully");
		
	}
	
	@GetMapping("/attempts/student/{studentId}")
	public ResponseEntity<List<Result>> getStudentAttempts(@PathVariable Long studentId){
		return ResponseEntity.ok(examservice.getStudentAttempts(studentId));
	}
	
	@GetMapping("/results/student/{studentId}")
	public ResponseEntity<List<Result>> getStudentResults(@PathVariable Long studentId){
		return ResponseEntity.ok(examservice.getStudentResults(studentId));
	}
	
	@GetMapping("/{examId}/results")
	public ResponseEntity<List<Result>> getExamResults(@PathVariable Long examId){
		return ResponseEntity.ok(examservice.getExamResults(examId));
	}
	
	@PostMapping("/results/{resultId}/publish")
	public ResponseEntity<Result> publishResult(@PathVariable Long resultId){
		return ResponseEntity.ok(examservice.publishResult(resultId));
	}
	
	@PutMapping("/results")
	public ResponseEntity<Result> updateResult(@RequestBody Result result){
		return ResponseEntity.ok(examservice.updateResult(result));
	}
}
