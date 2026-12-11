package com.campusactivities.repository;

import com.campusactivities.entity.CampusEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CampusEventRepository extends JpaRepository<CampusEvent, Long> {
    List<CampusEvent> findAllByOrderByEventDateAscStartTimeAsc();
    List<CampusEvent> findByActivityIdOrderByEventDateAsc(Long activityId);
}
