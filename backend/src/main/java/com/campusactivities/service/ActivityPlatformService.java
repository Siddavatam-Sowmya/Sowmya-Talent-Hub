package com.campusactivities.service;

import com.campusactivities.dto.ActivityRequestDto;
import com.campusactivities.dto.EventRequestDto;
import com.campusactivities.dto.ParticipationUpdateDto;
import com.campusactivities.entity.*;
import com.campusactivities.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;

@Service
public class ActivityPlatformService {

    private final UserRepository userRepository;
    private final ActivityRepository activityRepository;
    private final CampusEventRepository eventRepository;
    private final ActivityRegistrationRepository activityRegRepository;
    private final EventRegistrationRepository eventRegRepository;
    private final ParticipationRecordRepository participationRepository;
    private final NotificationRepository notificationRepository;

    public ActivityPlatformService(
            UserRepository userRepository,
            ActivityRepository activityRepository,
            CampusEventRepository eventRepository,
            ActivityRegistrationRepository activityRegRepository,
            EventRegistrationRepository eventRegRepository,
            ParticipationRecordRepository participationRepository,
            NotificationRepository notificationRepository) {
        this.userRepository = userRepository;
        this.activityRepository = activityRepository;
        this.eventRepository = eventRepository;
        this.activityRegRepository = activityRegRepository;
        this.eventRegRepository = eventRegRepository;
        this.participationRepository = participationRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getBootstrap(Long userId) {
        List<User> users = userRepository.findAll();
        User currentUser = userId != null
                ? userRepository.findById(userId).orElse(users.isEmpty() ? null : users.get(0))
                : (users.isEmpty() ? null : users.get(0));

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("users", users);
        payload.put("currentUser", currentUser);
        payload.put("activities", listActivities());
        payload.put("events", listEvents());
        payload.put("activityRegistrations", activityRegRepository.findAll());
        payload.put("eventRegistrations", eventRegRepository.findAll());
        payload.put("participationRecords", participationRepository.findAll());
        payload.put("notifications", currentUser != null
                ? notificationRepository.findByRecipientIdOrderByCreatedAtDesc(currentUser.getId())
                : List.of());
        return payload;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listActivities() {
        List<Activity> all = activityRepository.findAll();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Activity a : all) {
            long enrolled = activityRegRepository.countByActivityIdAndStatus(
                    a.getId(), ActivityRegistration.Status.REGISTERED);
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", a.getId());
            row.put("title", a.getTitle());
            row.put("category", a.getCategory().name());
            row.put("description", a.getDescription());
            row.put("coordinatorName", a.getCoordinatorName());
            row.put("venue", a.getVenue());
            row.put("meetingSchedule", a.getMeetingSchedule());
            row.put("maxCapacity", a.getMaxCapacity());
            row.put("enrolledCount", enrolled);
            row.put("imageUrl", a.getImageUrl());
            row.put("isNew", a.isNew());
            row.put("status", a.getStatus().name());
            result.add(row);
        }
        return result;
    }

    @Transactional
    public Activity createActivity(ActivityRequestDto dto) {
        User creator = userRepository.findById(dto.getCreatedById() != null ? dto.getCreatedById() : 1L)
                .orElseThrow(() -> new IllegalArgumentException("Admin user not found"));

        Activity activity = new Activity();
        activity.setTitle(dto.getTitle().trim());
        activity.setCategory(Activity.Category.valueOf(dto.getCategory().toUpperCase()));
        activity.setDescription(dto.getDescription().trim());
        activity.setCoordinatorName(dto.getCoordinatorName().trim());
        activity.setVenue(dto.getVenue().trim());
        activity.setMeetingSchedule(dto.getMeetingSchedule().trim());
        activity.setMaxCapacity(dto.getMaxCapacity());
        activity.setImageUrl(dto.getImageUrl());
        activity.setNew(true);
        activity.setStatus(dto.getStatus() != null
                ? Activity.Status.valueOf(dto.getStatus().toUpperCase())
                : Activity.Status.ACTIVE);
        activity.setCreatedBy(creator);
        Activity saved = activityRepository.save(activity);

        for (User student : userRepository.findByRole(User.Role.STUDENT)) {
            createNotification(
                    student,
                    null,
                    "New Activity Alert: " + saved.getTitle(),
                    saved.getTitle() + " (" + saved.getCategory().name() + ") is now open for registration.",
                    Notification.NotificationType.NEW_ACTIVITY
            );
        }
        return saved;
    }

    @Transactional
    public Activity updateActivity(Long id, ActivityRequestDto dto) {
        Activity activity = activityRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Activity not found: " + id));
        activity.setTitle(dto.getTitle().trim());
        activity.setCategory(Activity.Category.valueOf(dto.getCategory().toUpperCase()));
        activity.setDescription(dto.getDescription().trim());
        activity.setCoordinatorName(dto.getCoordinatorName().trim());
        activity.setVenue(dto.getVenue().trim());
        activity.setMeetingSchedule(dto.getMeetingSchedule().trim());
        activity.setMaxCapacity(dto.getMaxCapacity());
        if (dto.getImageUrl() != null) activity.setImageUrl(dto.getImageUrl());
        if (dto.getStatus() != null) activity.setStatus(Activity.Status.valueOf(dto.getStatus().toUpperCase()));
        return activityRepository.save(activity);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listEvents() {
        List<CampusEvent> events = eventRepository.findAllByOrderByEventDateAscStartTimeAsc();
        List<Map<String, Object>> result = new ArrayList<>();
        for (CampusEvent e : events) {
            long registered = eventRegRepository.countByEventIdAndRegistrationStatus(
                    e.getId(), EventRegistration.Status.CONFIRMED);
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", e.getId());
            row.put("activityId", e.getActivity().getId());
            row.put("activityTitle", e.getActivity().getTitle());
            row.put("activityCategory", e.getActivity().getCategory().name());
            row.put("title", e.getTitle());
            row.put("description", e.getDescription());
            row.put("eventDate", e.getEventDate().toString());
            row.put("startTime", e.getStartTime().toString());
            row.put("endTime", e.getEndTime().toString());
            row.put("venue", e.getVenue());
            row.put("maxParticipants", e.getMaxParticipants());
            row.put("registeredCount", registered);
            row.put("status", e.getStatus().name());
            result.add(row);
        }
        return result;
    }

    @Transactional
    public CampusEvent createEvent(EventRequestDto dto) {
        Activity activity = activityRepository.findById(dto.getActivityId())
                .orElseThrow(() -> new IllegalArgumentException("Activity not found: " + dto.getActivityId()));

        CampusEvent event = new CampusEvent();
        event.setActivity(activity);
        event.setTitle(dto.getTitle().trim());
        event.setDescription(dto.getDescription().trim());
        event.setEventDate(LocalDate.parse(dto.getEventDate()));
        event.setStartTime(LocalTime.parse(dto.getStartTime()));
        event.setEndTime(LocalTime.parse(dto.getEndTime()));
        event.setVenue(dto.getVenue().trim());
        event.setMaxParticipants(dto.getMaxParticipants());
        event.setStatus(dto.getStatus() != null
                ? CampusEvent.Status.valueOf(dto.getStatus().toUpperCase())
                : CampusEvent.Status.UPCOMING);
        CampusEvent saved = eventRepository.save(event);

        // Notify students enrolled in the parent activity
        List<ActivityRegistration> members = activityRegRepository.findByActivityIdAndStatus(
                activity.getId(), ActivityRegistration.Status.REGISTERED);
        for (ActivityRegistration member : members) {
            createNotification(
                    member.getStudent(),
                    saved,
                    "New Event: " + saved.getTitle(),
                    activity.getTitle() + " scheduled a new session on " + saved.getEventDate() + " at " + saved.getVenue() + ".",
                    Notification.NotificationType.EVENT_UPDATE
            );
        }
        return saved;
    }

    @Transactional
    public CampusEvent updateEvent(Long id, EventRequestDto dto) {
        CampusEvent event = eventRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Event not found: " + id));
        if (dto.getActivityId() != null && !dto.getActivityId().equals(event.getActivity().getId())) {
            Activity activity = activityRepository.findById(dto.getActivityId())
                    .orElseThrow(() -> new IllegalArgumentException("Activity not found"));
            event.setActivity(activity);
        }
        event.setTitle(dto.getTitle().trim());
        event.setDescription(dto.getDescription().trim());
        event.setEventDate(LocalDate.parse(dto.getEventDate()));
        event.setStartTime(LocalTime.parse(dto.getStartTime()));
        event.setEndTime(LocalTime.parse(dto.getEndTime()));
        event.setVenue(dto.getVenue().trim());
        event.setMaxParticipants(dto.getMaxParticipants());
        if (dto.getStatus() != null) {
            event.setStatus(CampusEvent.Status.valueOf(dto.getStatus().toUpperCase()));
        }
        CampusEvent updated = eventRepository.save(event);

        // Broadcast update notification to all registered students
        List<EventRegistration> regs = eventRegRepository.findByEventIdAndRegistrationStatus(
                updated.getId(), EventRegistration.Status.CONFIRMED);
        for (EventRegistration reg : regs) {
            createNotification(
                    reg.getStudent(),
                    updated,
                    "Event Updated: " + updated.getTitle(),
                    "Schedule or venue updated to " + updated.getEventDate() + " · " + updated.getStartTime() + " at " + updated.getVenue() + " (" + updated.getStatus().name() + ").",
                    Notification.NotificationType.EVENT_UPDATE
            );
        }
        return updated;
    }

    @Transactional
    public ActivityRegistration registerForActivity(Long studentId, Long activityId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));
        Activity activity = activityRepository.findById(activityId)
                .orElseThrow(() -> new IllegalArgumentException("Activity not found"));

        long currentCount = activityRegRepository.countByActivityIdAndStatus(
                activityId, ActivityRegistration.Status.REGISTERED);
        ActivityRegistration.Status targetStatus = currentCount >= activity.getMaxCapacity()
                ? ActivityRegistration.Status.WAITLISTED
                : ActivityRegistration.Status.REGISTERED;

        ActivityRegistration reg = activityRegRepository.findByStudentIdAndActivityId(studentId, activityId)
                .orElseGet(ActivityRegistration::new);
        reg.setStudent(student);
        reg.setActivity(activity);
        reg.setStatus(targetStatus);
        ActivityRegistration saved = activityRegRepository.save(reg);

        createNotification(
                student,
                null,
                targetStatus == ActivityRegistration.Status.REGISTERED
                        ? "Joined " + activity.getTitle()
                        : "Waitlisted for " + activity.getTitle(),
                "Your activity registration status is " + targetStatus.name() + ". Meetings: " + activity.getMeetingSchedule() + ".",
                Notification.NotificationType.REGISTRATION
        );
        return saved;
    }

    @Transactional
    public void withdrawFromActivity(Long studentId, Long activityId) {
        activityRegRepository.findByStudentIdAndActivityId(studentId, activityId).ifPresent(reg -> {
            reg.setStatus(ActivityRegistration.Status.WITHDRAWN);
            activityRegRepository.save(reg);
        });
    }

    @Transactional
    public EventRegistration registerForEvent(Long studentId, Long eventId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));
        CampusEvent event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));

        EventRegistration reg = eventRegRepository.findByStudentIdAndEventId(studentId, eventId)
                .orElseGet(EventRegistration::new);
        reg.setStudent(student);
        reg.setEvent(event);
        reg.setRegistrationStatus(EventRegistration.Status.CONFIRMED);
        EventRegistration saved = eventRegRepository.save(reg);

        if (participationRepository.findByStudentIdAndEventId(studentId, eventId).isEmpty()) {
            ParticipationRecord pr = new ParticipationRecord();
            pr.setStudent(student);
            pr.setEvent(event);
            pr.setAttendanceStatus(ParticipationRecord.AttendanceStatus.PENDING);
            pr.setHoursEarned(BigDecimal.ZERO);
            pr.setRemarks("RSVP confirmed by student.");
            participationRepository.save(pr);
        }

        createNotification(
                student,
                event,
                "Event RSVP Confirmed: " + event.getTitle(),
                "Confirmed for " + event.getEventDate() + " at " + event.getVenue() + ".",
                Notification.NotificationType.REGISTRATION
        );
        return saved;
    }

    @Transactional
    public void cancelEventRegistration(Long studentId, Long eventId) {
        eventRegRepository.findByStudentIdAndEventId(studentId, eventId).ifPresent(reg -> {
            reg.setRegistrationStatus(EventRegistration.Status.CANCELLED);
            eventRegRepository.save(reg);
        });
    }

    @Transactional
    public ParticipationRecord upsertParticipation(ParticipationUpdateDto dto) {
        User student = userRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));
        CampusEvent event = eventRepository.findById(dto.getEventId())
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        User admin = dto.getRecordedById() != null
                ? userRepository.findById(dto.getRecordedById()).orElse(null)
                : null;

        ParticipationRecord record = participationRepository
                .findByStudentIdAndEventId(dto.getStudentId(), dto.getEventId())
                .orElseGet(ParticipationRecord::new);
        record.setStudent(student);
        record.setEvent(event);
        record.setAttendanceStatus(ParticipationRecord.AttendanceStatus.valueOf(dto.getAttendanceStatus().toUpperCase()));
        record.setHoursEarned(dto.getHoursEarned());
        record.setRemarks(dto.getRemarks());
        record.setRecordedBy(admin);
        ParticipationRecord saved = participationRepository.save(record);

        createNotification(
                student,
                event,
                "Participation Updated: " + event.getTitle(),
                "Attendance marked " + saved.getAttendanceStatus().name() + " (" + saved.getHoursEarned() + " hrs).",
                Notification.NotificationType.PARTICIPATION
        );
        return saved;
    }

    @Transactional
    public Notification markNotificationRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found"));
        notification.setRead(true);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void markAllNotificationsRead(Long recipientId) {
        List<Notification> list = notificationRepository.findByRecipientIdOrderByCreatedAtDesc(recipientId);
        for (Notification n : list) {
            if (!n.isRead()) {
                n.setRead(true);
            }
        }
        notificationRepository.saveAll(list);
    }

    @Transactional
    public User signupStudent(String fullName, String email, String studentCode, String department, String passwordHash) {
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }
        if (userRepository.existsByStudentCodeIgnoreCase(studentCode)) {
            throw new IllegalArgumentException("This student ID is already registered.");
        }
        User student = new User();
        student.setFullName(fullName.trim());
        student.setEmail(email.trim().toLowerCase());
        student.setStudentCode(studentCode.trim().toUpperCase());
        student.setDepartment(department.trim());
        student.setPasswordHash(passwordHash);
        student.setRole(User.Role.STUDENT);
        return userRepository.save(student);
    }

    @Transactional(readOnly = true)
    public User findStudentByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email.trim())
                .filter(u -> u.getRole() == User.Role.STUDENT)
                .orElseThrow(() -> new IllegalArgumentException("No student account found for this email."));
    }

    private void createNotification(
            User recipient,
            CampusEvent event,
            String title,
            String message,
            Notification.NotificationType type) {
        Notification n = new Notification();
        n.setRecipient(recipient);
        n.setEvent(event);
        n.setTitle(title);
        n.setMessage(message);
        n.setNotificationType(type);
        n.setRead(false);
        notificationRepository.save(n);
    }
}
