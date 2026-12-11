package com.campusactivities.repository;

import com.campusactivities.entity.EventRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EventRegistrationRepository extends JpaRepository<EventRegistration, Long> {
    Optional<EventRegistration> findByStudentIdAndEventId(Long studentId, Long eventId);
    List<EventRegistration> findByEventIdAndRegistrationStatus(Long eventId, EventRegistration.Status status);
    long countByEventIdAndRegistrationStatus(Long eventId, EventRegistration.Status status);
    List<EventRegistration> findByStudentId(Long studentId);
}
