package com.example.demo.Controller;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Model.Result;
import com.example.demo.Service.ResultService;

@CrossOrigin(origins="http://localhost:5173")
@RestController
@RequestMapping("/api/results")
public class ResultController {
	
	@Autowired
	private ResultService resultService;
	
	// Publish individual result
	@PostMapping("/publish/{resultId}")
	public ResponseEntity<?> publishResult(@PathVariable Long resultId) {
		try {
			System.out.println(" API CALL: Publishing result for resultId=" + resultId);
			
			if (resultId == null) {
				System.err.println(" Invalid parameter: resultId is null");
				Map<String, String> errorResponse = new HashMap<>();
				errorResponse.put("error", "Invalid parameter: resultId is required");
				return ResponseEntity.badRequest().body(errorResponse);
			}
			
			Result result = resultService.publishResult(resultId);
			System.out.println(" Result published: " + (result != null ? "YES" : "NO"));
			return ResponseEntity.ok(result);
		} catch (Exception e) {
			System.err.println(" CRASH PREVENTED in publishResult: " + e.getMessage());
			e.printStackTrace();
			Map<String, String> errorResponse = new HashMap<>();
			errorResponse.put("error", "Internal server error: " + e.getMessage());
			return ResponseEntity.internalServerError().body(errorResponse);
		}
	}
	
	// Publish all results for an exam
	@PostMapping("/publish/exam/{examId}")
	public ResponseEntity<?> publishAllResultsForExam(@PathVariable Long examId) {
		try {
			System.out.println(" API CALL: Publishing all results for examId=" + examId);
			
			if (examId == null) {
				System.err.println(" Invalid parameter: examId is null");
				Map<String, String> errorResponse = new HashMap<>();
				errorResponse.put("error", "Invalid parameter: examId is required");
				return ResponseEntity.badRequest().body(errorResponse);
			}
			
			List<Result> results = resultService.publishAllResultsForExam(examId);
			System.out.println(" Published " + results.size() + " results for examId=" + examId);
			return ResponseEntity.ok(results);
		} catch (Exception e) {
			System.err.println(" CRASH PREVENTED in publishAllResultsForExam: " + e.getMessage());
			e.printStackTrace();
			Map<String, String> errorResponse = new HashMap<>();
			errorResponse.put("error", "Internal server error: " + e.getMessage());
			return ResponseEntity.internalServerError().body(errorResponse);
		}
	}
	
	// Get published results for a student
	@GetMapping("/student/{studentId}")
	public ResponseEntity<?> getPublishedResultsForStudent(@PathVariable Long studentId) {
		try {
			System.out.println(" API CALL: Getting published results for studentId=" + studentId);
			
			if (studentId == null) {
				System.err.println(" Invalid parameter: studentId is null");
				Map<String, String> errorResponse = new HashMap<>();
				errorResponse.put("error", "Invalid parameter: studentId is required");
				return ResponseEntity.badRequest().body(errorResponse);
			}
			
			List<Result> results = resultService.getPublishedResultsForStudent(studentId);
			System.out.println(" Found " + results.size() + " published results for studentId=" + studentId);
			return ResponseEntity.ok(results);
		} catch (Exception e) {
			System.err.println(" CRASH PREVENTED in getPublishedResultsForStudent: " + e.getMessage());
			e.printStackTrace();
			Map<String, String> errorResponse = new HashMap<>();
			errorResponse.put("error", "Internal server error: " + e.getMessage());
			return ResponseEntity.internalServerError().body(errorResponse);
		}
	}
	
	// Get all results for an exam (admin view)
	@GetMapping("/exam/{examId}")
	public ResponseEntity<?> getAllResultsForExam(@PathVariable Long examId) {
		try {
			System.out.println(" API CALL: Getting all results for examId=" + examId);
			
			if (examId == null) {
				System.err.println(" Invalid parameter: examId is null");
				Map<String, String> errorResponse = new HashMap<>();
				errorResponse.put("error", "Invalid parameter: examId is required");
				return ResponseEntity.badRequest().body(errorResponse);
			}
			
			List<Result> results = resultService.getAllResultsForExam(examId);
			System.out.println(" Found " + results.size() + " results for examId=" + examId);
			return ResponseEntity.ok(results);
		} catch (Exception e) {
			System.err.println(" CRASH PREVENTED in getAllResultsForExam: " + e.getMessage());
			e.printStackTrace();
			Map<String, String> errorResponse = new HashMap<>();
			errorResponse.put("error", "Internal server error: " + e.getMessage());
			return ResponseEntity.internalServerError().body(errorResponse);
		}
	}
	
	// Get specific result for student and exam
	@GetMapping("/student/{studentId}/exam/{examId}")
	public ResponseEntity<?> getResultByStudentAndExam(
			@PathVariable Long studentId, 
			@PathVariable Long examId) {
		try {
			System.out.println(" API CALL: Getting result for studentId=" + studentId + ", examId=" + examId);
			
			// Validate input parameters
			if (studentId == null || examId == null) {
				System.err.println(" Invalid parameters: studentId or examId is null");
				Map<String, String> errorResponse = new HashMap<>();
				errorResponse.put("error", "Invalid parameters: studentId and examId are required");
				return ResponseEntity.badRequest().body(errorResponse);
			}
			
			// Use the service method directly - same as admin side
			Result result = resultService.getResultByStudentAndExam(studentId, examId);
			System.out.println(" Result found: " + (result != null ? "YES" : "NO"));
			
			if (result != null) {
				System.out.println(" Result details: ID=" + result.getId() + 
					", StudentID=" + result.getStudentId() + 
					", ExamID=" + result.getExamId() +
					", Score=" + result.getScore() + 
					", TotalQuestions=" + result.getTotalQuestions() +
					", Published=" + result.isPublished());
				
				if (result.isPublished()) {
					System.out.println(" Result is published, returning to student");
					return ResponseEntity.ok(result);
				} else {
					System.out.println(" Result exists but not published for student");
					Map<String, String> errorResponse = new HashMap<>();
					errorResponse.put("error", "Results have not been published yet");
					return ResponseEntity.status(403).body(errorResponse);
				}
			} else {
				System.out.println(" No result found for studentId=" + studentId + ", examId=" + examId);
				return ResponseEntity.notFound().build();
			}
		} catch (Exception e) {
			System.err.println(" CRASH PREVENTED in getResultByStudentAndExam: " + e.getMessage());
			e.printStackTrace();
			Map<String, String> errorResponse = new HashMap<>();
			errorResponse.put("error", "Internal server error: " + e.getMessage());
			return ResponseEntity.internalServerError().body(errorResponse);
		}
	}
	
	// Get all results for a student (including unpublished - for student to see their own)
	@GetMapping("/student/{studentId}/all")
	public ResponseEntity<?> getResultsForStudent(@PathVariable Long studentId) {
		try {
			System.out.println(" API CALL: Getting all results for studentId=" + studentId);
			
			if (studentId == null) {
				System.err.println(" Invalid parameter: studentId is null");
				Map<String, String> errorResponse = new HashMap<>();
				errorResponse.put("error", "Invalid parameter: studentId is required");
				return ResponseEntity.badRequest().body(errorResponse);
			}
			
			List<Result> results = resultService.getResultsForStudent(studentId);
			System.out.println(" Found " + results.size() + " results for studentId=" + studentId);
			return ResponseEntity.ok(results);
		} catch (Exception e) {
			System.err.println(" CRASH PREVENTED in getResultsForStudent: " + e.getMessage());
			e.printStackTrace();
			Map<String, String> errorResponse = new HashMap<>();
			errorResponse.put("error", "Internal server error: " + e.getMessage());
			return ResponseEntity.internalServerError().body(errorResponse);
		}
	}
	
	// Get all attempts for a specific exam by a student
	@GetMapping("/student/{studentId}/exam/{examId}/attempts")
	public ResponseEntity<?> getAllAttemptsForStudentAndExam(
			@PathVariable Long studentId, 
			@PathVariable Long examId) {
		try {
			System.out.println(" API CALL: Getting all attempts for studentId=" + studentId + ", examId=" + examId);
			
			// Validate input parameters
			if (studentId == null || examId == null) {
				System.err.println(" Invalid parameters: studentId or examId is null");
				Map<String, String> errorResponse = new HashMap<>();
				errorResponse.put("error", "Invalid parameters: studentId and examId are required");
				return ResponseEntity.badRequest().body(errorResponse);
			}
			
			// Get all results for this student and exam (including unpublished)
			List<Result> attempts = resultService.getAllAttemptsForStudentAndExam(studentId, examId);
			System.out.println(" Found " + attempts.size() + " attempts for studentId=" + studentId + ", examId=" + examId);
			
			// Sort by submission date (newest first)
			attempts.sort((a, b) -> {
				if (a.getSubmittedAt() == null && b.getSubmittedAt() == null) return 0;
				if (a.getSubmittedAt() == null) return 1;
				if (b.getSubmittedAt() == null) return -1;
				return b.getSubmittedAt().compareTo(a.getSubmittedAt());
			});
			
			return ResponseEntity.ok(attempts);
		} catch (Exception e) {
			System.err.println(" CRASH PREVENTED in getAllAttemptsForStudentAndExam: " + e.getMessage());
			e.printStackTrace();
			Map<String, String> errorResponse = new HashMap<>();
			errorResponse.put("error", "Internal server error: " + e.getMessage());
			return ResponseEntity.internalServerError().body(errorResponse);
		}
	}
	
	// Global exception handler for this controller
	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, String>> handleGenericException(Exception e) {
		System.err.println(" GLOBAL EXCEPTION HANDLER: " + e.getMessage());
		e.printStackTrace();
		Map<String, String> errorResponse = new HashMap<>();
		errorResponse.put("error", "An unexpected error occurred");
		errorResponse.put("details", e.getMessage());
		return ResponseEntity.internalServerError().body(errorResponse);
	}
}