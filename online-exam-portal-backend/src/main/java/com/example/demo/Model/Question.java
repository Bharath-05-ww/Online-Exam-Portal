package com.example.demo.Model;

// ProctoringLog entity for tracking exam proctoring events
@Entity
public class ProctoringLog {
	
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	private Long id;
	private Long studentId;
	private Long examId;
	private String eventType; // TAB_SWITCH, WINDOW_BLUR, COPY_PASTE, RIGHT_CLICK, FULLSCREEN_EXIT, etc.
	private String description;
	private LocalDateTime timestamp;
	private boolean isViolation;
	private int severity; // 1-5 scale, 5 being most severe
	private String userAgent;
	private String ipAddress;
	
	public ProctoringLog() {
		this.timestamp = LocalDateTime.now();
		this.isViolation = false;
		this.severity = 1;
	}

	public ProctoringLog(Long studentId, Long examId, String eventType, String description) {
		this();
		this.studentId = studentId;
		this.examId = examId;
		this.eventType = eventType;
		this.description = description;
	}

	// Getters and Setters
	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }
	
	public Long getStudentId() { return studentId; }
	public void setStudentId(Long studentId) { this.studentId = studentId; }
	
	public Long getExamId() { return examId; }
	public void setExamId(Long examId) { this.examId = examId; }
	
	public String getEventType() { return eventType; }
	public void setEventType(String eventType) { this.eventType = eventType; }
	
	public String getDescription() { return description; }
	public void setDescription(String description) { this.description = description; }
	
	public LocalDateTime getTimestamp() { return timestamp; }
	public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
	
	public boolean isViolation() { return isViolation; }
	public void setViolation(boolean violation) { isViolation = violation; }
	
	public int getSeverity() { return severity; }
	public void setSeverity(int severity) { this.severity = severity; }
	
	public String getUserAgent() { return userAgent; }
	public void setUserAgent(String userAgent) { this.userAgent = userAgent; }
	
	public String getIpAddress() { return ipAddress; }
	public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
}

//

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Question {
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	private Long id;
	
	private String questionText;
	private String optionA;
	private String optionB;
	private String optionC;
	private String optionD;
	private String correctAnswer;
	
	@ManyToOne
	@JoinColumn(name="exam_id")
	private Exam exam;
	
	public Question() {
		
	}

	public Question(Long id, String questionText, String optionA, String optionB, String optionC, String optionD,
			String correctAnswer, Exam exam) {
		super();
		this.id = id;
		this.questionText = questionText;
		this.optionA = optionA;
		this.optionB = optionB;
		this.optionC = optionC;
		this.optionD = optionD;
		this.correctAnswer = correctAnswer;
		this.exam = exam;
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getQuestionText() {
		return questionText;
	}

	public void setQuestionText(String questionText) {
		this.questionText = questionText;
	}

	public String getOptionA() {
		return optionA;
	}

	public void setOptionA(String optionA) {
		this.optionA = optionA;
	}

	public String getOptionB() {
		return optionB;
	}

	public void setOptionB(String optionB) {
		this.optionB = optionB;
	}

	public String getOptionC() {
		return optionC;
	}

	public void setOptionC(String optionC) {
		this.optionC = optionC;
	}

	public String getOptionD() {
		return optionD;
	}

	public void setOptionD(String optionD) {
		this.optionD = optionD;
	}

	public String getCorrectAnswer() {
		return correctAnswer;
	}

	public void setCorrectAnswer(String correctAnswer) {
		this.correctAnswer = correctAnswer;
	}

	public Exam getExam() {
		return exam;
	}

	public void setExam(Exam exam) {
		this.exam = exam;
	}
	
	
	
}
