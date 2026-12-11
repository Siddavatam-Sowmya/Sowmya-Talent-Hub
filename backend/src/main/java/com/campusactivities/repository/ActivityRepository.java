package com.campusactivities.repository;

import com.campusactivities.entity.Activity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ActivityRepository extends JpaRepository<Activity, Long> {
    List<Activity> findByStatusOrderByTitleAsc(Activity.Status status);
    List<Activity> findByCategoryOrderByTitleAsc(Activity.Category category);
}
