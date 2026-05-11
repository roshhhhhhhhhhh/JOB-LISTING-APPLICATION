package com.xo.supplychain.service;

import com.xo.supplychain.model.Notification;
import com.xo.supplychain.model.User;
import com.xo.supplychain.repository.NotificationRepository;
import com.xo.supplychain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public List<Notification> getNotificationsForUser(String authenticatedEmail) {
        User user = getAuthenticatedUser(authenticatedEmail);
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    public Notification markAsRead(Long notificationId, String authenticatedEmail) {
        User user = getAuthenticatedUser(authenticatedEmail);
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found."));

        if (!user.getId().equals(notification.getUserId())) {
            throw new IllegalArgumentException("You cannot update another user's notification.");
        }

        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    public Map<String, Long> getNotificationSummary(String authenticatedEmail) {
        User user = getAuthenticatedUser(authenticatedEmail);
        long unreadCount = notificationRepository.countByUserIdAndIsReadFalse(user.getId());
        return Map.of("unreadCount", unreadCount);
    }

    private User getAuthenticatedUser(String authenticatedEmail) {
        return userRepository.findByEmail(authenticatedEmail)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found."));
    }
}
