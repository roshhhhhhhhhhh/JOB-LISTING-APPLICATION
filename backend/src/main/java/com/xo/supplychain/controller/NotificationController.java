package com.xo.supplychain.controller;

import com.xo.supplychain.model.Notification;
import com.xo.supplychain.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public List<Notification> getNotifications(Authentication authentication) {
        return notificationService.getNotificationsForUser(authentication.getName());
    }

    @GetMapping("/summary")
    public Map<String, Long> getNotificationSummary(Authentication authentication) {
        return notificationService.getNotificationSummary(authentication.getName());
    }

    @PutMapping("/{notificationId}/read")
    public Notification markAsRead(@PathVariable Long notificationId, Authentication authentication) {
        return notificationService.markAsRead(notificationId, authentication.getName());
    }
}
