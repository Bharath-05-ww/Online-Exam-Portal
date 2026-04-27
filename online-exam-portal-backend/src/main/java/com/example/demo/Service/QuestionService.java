package com.example.demo.Service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.Model.Exam;
import com.example.demo.Model.Question;
import com.example.demo.Repository.ExamRepository;
import com.example.demo.Repository.QuestionRepository;
import com.example.demo.dto.BulkQuestionsRequest;
import com.example.demo.dto.QuestionBulkItemDTO;

@Service
public class QuestionService {
	@Autowired
	private QuestionRepository questionRepo;
	@Autowired
	private ExamRepository examRepo;
	
	public Question addQuestion(Question question) {
		Long examId = question.getExam().getId();
		Exam exam = examRepo.findById(examId).orElseThrow(() -> new RuntimeException("Examnot found"));
		question.setExam(exam);
		return questionRepo.save(question);
	}
	
	public List<Question> getQuestionByExamId(Long examId){
		return questionRepo.findByExam_Id(examId);
	}

	public void deleteQuestion(Long id) {
		questionRepo.deleteById(id);
		
	}

	@Transactional
	public List<Question> addBulkQuestions(BulkQuestionsRequest request) {
		if (request.getExamId() == null || request.getQuestions() == null || request.getQuestions().isEmpty()) {
			throw new IllegalArgumentException("examId and at least one question are required");
		}
		Exam exam = examRepo.findById(request.getExamId())
				.orElseThrow(() -> new RuntimeException("Exam not found"));
		List<Question> batch = new ArrayList<>();
		for (QuestionBulkItemDTO item : request.getQuestions()) {
			if (item == null) {
				continue;
			}
			String qt = trimToNull(item.getQuestionText());
			String a = trimToNull(item.getOptionA());
			String b = trimToNull(item.getOptionB());
			String c = trimToNull(item.getOptionC());
			String d = trimToNull(item.getOptionD());
			String correct = trimToNull(item.getCorrectAnswer());
			if (qt == null || a == null || b == null || c == null || d == null || correct == null) {
				continue;
			}
			Question q = new Question();
			q.setQuestionText(qt);
			q.setOptionA(a);
			q.setOptionB(b);
			q.setOptionC(c);
			q.setOptionD(d);
			q.setCorrectAnswer(correct);
			q.setExam(exam);
			batch.add(q);
		}
		if (batch.isEmpty()) {
			throw new IllegalArgumentException("No valid questions to save");
		}
		return questionRepo.saveAll(batch);
	}

	private static String trimToNull(String s) {
		if (s == null) {
			return null;
		}
		String t = s.trim();
		return t.isEmpty() ? null : t;
	}
}
