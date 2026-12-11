package com.campusactivities.repository;

import com.campusactivities.entity.ActivityRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ActivityRegistrationRepository extends JpaRepository<ActivityRegistration, Long> {
    Optional<ActivityRegistration> findByStudentIdAndActivityId(Long studentId, Long activityId);
    List<ActivityRegistration> findByActivityIdAndStatus(Long activityId, ActivityRegistration.Status status);
    long countByActivityIdAndStatus(Long activityId, ActivityRegistration.Status status);
    List<ActivityRegistration> findByStudentId(Long studentId);
}
