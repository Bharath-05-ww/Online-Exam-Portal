package com.example.demo.Service;

import java.util.List;
import java.util.ArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.Model.Result;
import com.example.demo.Repository.ResultRepository;

@Service
public class ResultService {
	
	@Autowired
	ResultRepository resultrepo;
	
	public Result saveResult(Result result) {
		return resultrepo.save(result);
	}
	
	public Result publishResult(Long resultId) {
		Result result = resultrepo.findById(resultId)
			.orElseThrow(() -> new RuntimeException("Result not found with id: " + resultId));
		result.setPublished(true);
		return resultrepo.save(result);
	}
	
	public List<Result> publishAllResultsForExam(Long examId) {
		List<Result> results = resultrepo.findByExamId(examId);
		for(Result result : results) {
			result.setPublished(true);
		}
		return resultrepo.saveAll(results);
	}
	
	public List<Result> getPublishedResultsForStudent(Long studentId) {
		return resultrepo.findByStudentIdAndIsPublished(studentId, true);
	}
	
	public List<Result> getAllResultsForExam(Long examId) {
		try {
			return resultrepo.findByExamId(examId);
		} catch (Exception e) {
			System.err.println(" SERVICE CRASH in getAllResultsForExam: " + e.getMessage());
			e.printStackTrace();
			return new ArrayList<>();
		}
	}
	
	public Result getResultByStudentAndExam(Long studentId, Long examId) {
		try {
			System.out.println(" SERVICE: Looking for result - studentId=" + studentId + ", examId=" + examId);
			
			if (studentId == null || examId == null) {
				System.err.println(" SERVICE: Invalid parameters - studentId or examId is null");
				return null;
			}
			
			List<Result> results = resultrepo.findByStudentIdAndExamId(studentId, examId);
			Result result = results.isEmpty() ? null : results.get(0); // Get first result (most recent)
			System.out.println(" SERVICE: Result lookup completed - found: " + (result != null ? "YES" : "NO"));
			
			if (result != null) {
				System.out.println(" SERVICE: Result details - ID=" + result.getId() + 
					", Score=" + result.getScore() + "/" + result.getTotalQuestions() +
					", Published=" + result.isPublished());
			}
			
			return result;
		} catch (Exception e) {
			System.err.println(" SERVICE CRASH in getResultByStudentAndExam: " + e.getMessage());
			e.printStackTrace();
			return null;
		}
	}
	
	public List<Result> getResultsForStudent(Long studentId) {
		try {
			System.out.println(" SERVICE: Getting all results for studentId=" + studentId);
			
			if (studentId == null) {
				System.err.println(" SERVICE: Invalid parameter - studentId is null");
				return new ArrayList<>(); // Return empty list instead of crashing
			}
			
			List<Result> results = resultrepo.findByStudentId(studentId);
			System.out.println(" SERVICE: Found " + results.size() + " results for studentId=" + studentId);
			return results;
		} catch (Exception e) {
			System.err.println(" SERVICE CRASH in getResultsForStudent: " + e.getMessage());
			e.printStackTrace();
			return new ArrayList<>(); // Return empty list instead of crashing
		}
	}
	
	public List<Result> getAllAttemptsForStudentAndExam(Long studentId, Long examId) {
		try {
			System.out.println(" SERVICE: Getting all attempts for studentId=" + studentId + ", examId=" + examId);
			
			if (studentId == null || examId == null) {
				System.err.println(" SERVICE: Invalid parameters - studentId or examId is null");
				return new ArrayList<>();
			}
			
			// Get all results for this student and exam
			List<Result> attempts = resultrepo.findByStudentIdAndExamId(studentId, examId);
			System.out.println(" SERVICE: Found " + attempts.size() + " attempts for studentId=" + studentId + ", examId=" + examId);
			
			return attempts;
		} catch (Exception e) {
			System.err.println(" SERVICE CRASH in getAllAttemptsForStudentAndExam: " + e.getMessage());
			e.printStackTrace();
			return new ArrayList<>();
		}
	}
}