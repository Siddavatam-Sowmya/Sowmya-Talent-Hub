package com.campusactivities.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class ParticipationUpdateDto {
    @NotNull
    private Long studentId;
    @NotNull
    private Long eventId;
    @NotBlank
    private String attendanceStatus;
    @NotNull
    @DecimalMin("0.00")
    private BigDecimal hoursEarned;
    private String remarks;
    private Long recordedById;

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public Long getEventId() { return eventId; }
    public void setEventId(Long eventId) { this.eventId = eventId; }
    public String getAttendanceStatus() { return attendanceStatus; }
    public void setAttendanceStatus(String attendanceStatus) { this.attendanceStatus = attendanceStatus; }
    public BigDecimal getHoursEarned() { return hoursEarned; }
    public void setHoursEarned(BigDecimal hoursEarned) { this.hoursEarned = hoursEarned; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public Long getRecordedById() { return recordedById; }
    public void setRecordedById(Long recordedById) { this.recordedById = recordedById; }
}
