package com.campusactivities.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "event_registrations",
    uniqueConstraints = @UniqueConstraint(name = "uq_student_event", columnNames = {"student_id", "event_id"})
)
public class EventRegistration {

    public enum Status {
        CONFIRMED, CANCELLED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "event_id", nullable = false)
    private CampusEvent event;

    @Enumerated(EnumType.STRING)
    @Column(name = "registration_status", nullable = false, length = 20)
    private Status registrationStatus = Status.CONFIRMED;

    @Column(name = "registered_at", nullable = false, updatable = false)
    private Instant registeredAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.registeredAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public CampusEvent getEvent() { return event; }
    public void setEvent(CampusEvent event) { this.event = event; }
    public Status getRegistrationStatus() { return registrationStatus; }
    public void setRegistrationStatus(Status registrationStatus) { this.registrationStatus = registrationStatus; }
    public Instant getRegisteredAt() { return registeredAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
