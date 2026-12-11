package com.campusactivities.controller;

import com.campusactivities.dto.ActivityRequestDto;
import com.campusactivities.dto.EventRequestDto;
import com.campusactivities.dto.ParticipationUpdateDto;
import com.campusactivities.service.ActivityPlatformService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class ApiController {

    private final ActivityPlatformService platformService;

    public ApiController(ActivityPlatformService platformService) {
        this.platformService = platformService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "OK", "database", "MySQL", "backend", "Spring Boot JPA");
    }

    @GetMapping("/bootstrap")
    public Map<String, Object> bootstrap(@RequestParam(required = false) Long userId) {
        return platformService.getBootstrap(userId);
    }

    @PostMapping("/auth/signup")
    public ResponseEntity<?> signupStudent(@RequestBody Map<String, String> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                platformService.signupStudent(
                        body.getOrDefault("fullName", ""),
                        body.getOrDefault("email", ""),
                        body.getOrDefault("studentCode", ""),
                        body.getOrDefault("department", "CSE · KL University"),
                        body.getOrDefault("password", "")
                )
        );
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> loginStudent(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(platformService.findStudentByEmail(body.getOrDefault("email", "")));
    }

    @GetMapping("/activities")
    public ResponseEntity<?> listActivities() {
        return ResponseEntity.ok(platformService.listActivities());
    }

    @PostMapping("/activities")
    public ResponseEntity<?> createActivity(@Valid @RequestBody ActivityRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(platformService.createActivity(dto));
    }

    @PutMapping("/activities/{id}")
    public ResponseEntity<?> updateActivity(@PathVariable Long id, @Valid @RequestBody ActivityRequestDto dto) {
        return ResponseEntity.ok(platformService.updateActivity(id, dto));
    }

    @GetMapping("/events")
    public ResponseEntity<?> listEvents() {
        return ResponseEntity.ok(platformService.listEvents());
    }

    @PostMapping("/events")
    public ResponseEntity<?> createEvent(@Valid @RequestBody EventRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(platformService.createEvent(dto));
    }

    @PutMapping("/events/{id}")
    public ResponseEntity<?> updateEvent(@PathVariable Long id, @Valid @RequestBody EventRequestDto dto) {
        return ResponseEntity.ok(platformService.updateEvent(id, dto));
    }

    @PostMapping("/activity-registrations")
    public ResponseEntity<?> registerActivity(@RequestBody Map<String, Long> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(platformService.registerForActivity(body.get("studentId"), body.get("activityId")));
    }

    @DeleteMapping("/activity-registrations/{activityId}/student/{studentId}")
    public ResponseEntity<?> withdrawActivity(@PathVariable Long activityId, @PathVariable Long studentId) {
        platformService.withdrawFromActivity(studentId, activityId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/event-registrations")
    public ResponseEntity<?> registerEvent(@RequestBody Map<String, Long> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(platformService.registerForEvent(body.get("studentId"), body.get("eventId")));
    }

    @DeleteMapping("/event-registrations/{eventId}/student/{studentId}")
    public ResponseEntity<?> cancelEvent(@PathVariable Long eventId, @PathVariable Long studentId) {
        platformService.cancelEventRegistration(studentId, eventId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/participation")
    public ResponseEntity<?> upsertParticipation(@Valid @RequestBody ParticipationUpdateDto dto) {
        return ResponseEntity.ok(platformService.upsertParticipation(dto));
    }

    @PatchMapping("/notifications/{id}/read")
    public ResponseEntity<?> markNotificationRead(@PathVariable Long id) {
        return ResponseEntity.ok(platformService.markNotificationRead(id));
    }

    @PatchMapping("/notifications/read-all")
    public ResponseEntity<?> markAllNotificationsRead(@RequestParam Long recipientId) {
        platformService.markAllNotificationsRead(recipientId);
        return ResponseEntity.noContent().build();
    }
}
