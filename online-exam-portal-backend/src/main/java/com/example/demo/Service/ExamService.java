package com.example.demo.Service;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.Model.Exam;
import com.example.demo.Model.Question;
import com.example.demo.Model.Result;
import com.example.demo.Repository.ExamRepository;
import com.example.demo.Repository.QuestionRepository;
import com.example.demo.Repository.ResultRepository;
import com.example.demo.dto.AnswerDTO;
import com.example.demo.dto.SubmitExamDTO;
import com.example.demo.dto.ProctoringEventDTO;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;

@Service
public class ExamService {
	
	@Autowired
	private ExamRepository examrepository;
	
	@Autowired
	private QuestionRepository questionRepo;
	
	@Autowired
	private ResultRepository resultRepo;
	
	public Exam createExam(Exam exam) {
		return examrepository.save(exam);
	}
	
	public Result submitExam(SubmitExamDTO submitExamdto) {
		// Always create a new result to allow retakes
		int score=0;
		for(AnswerDTO answer:submitExamdto.getAnswers()) {
			Question question = questionRepo.findById(answer.getQuestionId()).orElseThrow(() -> new RuntimeException("Question not found"));
			if(question.getCorrectAnswer().equals(answer.getSelectedAnswer())) {
				score++;
			}
		}
		Result result = new Result();
		result.setExamId(submitExamdto.getExamId());
		result.setStudentId(submitExamdto.getStudentId());
		result.setScore(score);
		result.setTotalQuestions(submitExamdto.getAnswers().size());
		result.setPublished(false); // Default to unpublished
		
		// Initialize proctoring fields
		result.setViolationCount(0);
		result.setHasTabSwitchViolation(false);
		result.setHasCopyPasteViolation(false);
		result.setHasRightClickViolation(false);
		result.setHasFullscreenExitViolation(false);
		result.setProctoringSummary("No violations detected");
		
		return resultRepo.save(result);
	}

	public List<Exam> getAllExams() {
		return examrepository.findAll();
	}

	public Optional<Exam> getExamById(Long id) {
		return examrepository.findById(id);
	}

	public void deleteExam(Long id) {
		examrepository.deleteById(id);
		
	}
	
	public List<Result> getStudentAttempts(Long studentId) {
		return resultRepo.findByStudentId(studentId);
	}
	
	public List<Result> getStudentResults(Long studentId) {
		return resultRepo.findByStudentIdAndIsPublished(studentId, true);
	}
	
	public Result publishResult(Long resultId) {
		Result result = resultRepo.findById(resultId)
				.orElseThrow(() -> new RuntimeException("Result not found"));
		result.setPublished(true);
		return resultRepo.save(result);
	}
	
	public List<Result> getExamResults(Long examId) {
		return resultRepo.findByExamId(examId);
	}
	
	public Result updateResult(Result result) {
		return resultRepo.save(result);
	}

}
