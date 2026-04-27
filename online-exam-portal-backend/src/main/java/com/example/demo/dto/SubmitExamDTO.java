package com.example.demo.dto;

// DTO for proctoring events
public class ProctoringEventDTO {
    private Long studentId;
    private Long examId;
    private String eventType;
    private String description;
    private String userAgent;
    private String ipAddress;
    private Long timestamp;
    
    public ProctoringEventDTO() {}
    
    public ProctoringEventDTO(Long studentId, Long examId, String eventType, String description) {
        this.studentId = studentId;
        this.examId = examId;
        this.eventType = eventType;
        this.description = description;
        this.timestamp = System.currentTimeMillis();
    }
    
    // Getters and Setters
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    
    public Long getExamId() { return examId; }
    public void setExamId(Long examId) { this.examId = examId; }
    
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public String getUserAgent() { return userAgent; }
    public void setUserAgent(String userAgent) { this.userAgent = userAgent; }
    
    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
    
    public Long getTimestamp() { return timestamp; }
    public void setTimestamp(Long timestamp) { this.timestamp = timestamp; }
}

//

import java.util.List;

public class SubmitExamDTO {
	private Long examId;
	private Long studentId;
	private List<AnswerDTO> answers;
	public Long getExamId() {
		return examId;
	}
	public void setExamId(Long examId) {
		this.examId = examId;
	}
	public Long getStudentId() {
		return studentId;
	}
	public void setStudentId(Long studentId) {
		this.studentId = studentId;
	}
	public List<AnswerDTO> getAnswers() {
		return answers;
	}
	public void setAnswers(List<AnswerDTO> answers) {
		this.answers = answers;
	}
	
}
