package com.example.demo.dto;

import java.util.List;

public class BulkQuestionsRequest {
	private Long examId;
	private List<QuestionBulkItemDTO> questions;

	public Long getExamId() {
		return examId;
	}

	public void setExamId(Long examId) {
		this.examId = examId;
	}

	public List<QuestionBulkItemDTO> getQuestions() {
		return questions;
	}

	public void setQuestions(List<QuestionBulkItemDTO> questions) {
		this.questions = questions;
	}
}
