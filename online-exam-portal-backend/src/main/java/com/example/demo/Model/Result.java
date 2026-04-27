package com.example.demo.Model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDateTime;

@Entity
public class Result {
	
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	private Long id;
	private Long studentId;
	private Long examId;
	private int score;
	private int totalQuestions;
	private boolean isPublished;
	private LocalDateTime submittedAt;
	private LocalDateTime publishedAt;
	
	// Proctoring fields
	private int violationCount;
	private boolean hasTabSwitchViolation;
	private boolean hasCopyPasteViolation;
	private boolean hasRightClickViolation;
	private boolean hasFullscreenExitViolation;
	private String proctoringSummary;
	
	public Result() {
		
	}

	public Result(Long id, Long studentId, Long examId, int score, int totalQuestions) {
		super();
		this.id = id;
		this.studentId = studentId;
		this.examId = examId;
		this.score = score;
		this.totalQuestions = totalQuestions;
		this.isPublished = false;
		this.submittedAt = LocalDateTime.now();
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Long getStudentId() {
		return studentId;
	}

	public void setStudentId(Long studentId) {
		this.studentId = studentId;
	}

	public Long getExamId() {
		return examId;
	}

	public void setExamId(Long examId) {
		this.examId = examId;
	}

	public int getScore() {
		return score;
	}

	public void setScore(int score) {
		this.score = score;
	}

	public int getTotalQuestions() {
		return totalQuestions;
	}

	public void setTotalQuestions(int totalQuestions) {
		this.totalQuestions = totalQuestions;
	}
	
	public boolean isPublished() {
		return isPublished;
	}

	public void setPublished(boolean isPublished) {
		this.isPublished = isPublished;
		if (isPublished && publishedAt == null) {
			this.publishedAt = LocalDateTime.now();
		}
	}

	public LocalDateTime getSubmittedAt() {
		return submittedAt;
	}

	public void setSubmittedAt(LocalDateTime submittedAt) {
		this.submittedAt = submittedAt;
	}

	public LocalDateTime getPublishedAt() {
		return publishedAt;
	}

	public void setPublishedAt(LocalDateTime publishedAt) {
		this.publishedAt = publishedAt;
	}

}
