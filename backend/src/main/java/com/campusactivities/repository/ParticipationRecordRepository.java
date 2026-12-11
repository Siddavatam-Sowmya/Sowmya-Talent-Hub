package com.campusactivities.repository;

import com.campusactivities.entity.ParticipationRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ParticipationRecordRepository extends JpaRepository<ParticipationRecord, Long> {
    Optional<ParticipationRecord> findByStudentIdAndEventId(Long studentId, Long eventId);
    List<ParticipationRecord> findByStudentIdOrderByRecordedAtDesc(Long studentId);
    List<ParticipationRecord> findByEventIdOrderByRecordedAtDesc(Long eventId);
}
