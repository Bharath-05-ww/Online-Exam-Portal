package com.example.demo.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Model.Question;
import com.example.demo.Service.QuestionService;
import com.example.demo.dto.BulkQuestionsRequest;

@RestController
@RequestMapping("/api/questions")
@CrossOrigin(origins="http://localhost:5173")
public class QuestionController {
	@Autowired
	private QuestionService questionService;
	
	@PostMapping
	public ResponseEntity<Question> addQuestion(@RequestBody Question question){
		Question savedQuestion = questionService.addQuestion(question);
		return ResponseEntity.ok(savedQuestion);
	}

	@PostMapping("/bulk")
	public ResponseEntity<?> addBulkQuestions(@RequestBody BulkQuestionsRequest request) {
		try {
			return ResponseEntity.ok(questionService.addBulkQuestions(request));
		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(e.getMessage());
		}
	}
	
	@GetMapping("/exam/{examId}")
	public ResponseEntity<?> getQuestionsByExam(@PathVariable Long examId){
		return ResponseEntity.ok(questionService.getQuestionByExamId(examId));
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteQuestion(@PathVariable Long id){
		questionService.deleteQuestion(id);
		return ResponseEntity.ok("Question deleted Sucessfully");
	}
}
