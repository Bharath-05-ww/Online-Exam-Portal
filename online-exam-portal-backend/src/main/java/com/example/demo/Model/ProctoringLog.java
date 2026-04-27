package com.example.demo.Model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDateTime;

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
