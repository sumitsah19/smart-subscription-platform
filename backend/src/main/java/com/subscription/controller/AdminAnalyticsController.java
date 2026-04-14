package com.subscription.controller;

import com.subscription.dto.AnalyticsOverviewResponse;
import com.subscription.dto.TrendsResponse;
import com.subscription.dto.UserAnalyticsResponse;
import com.subscription.service.AdminAnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/analytics")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAnalyticsController {

    @Autowired
    private AdminAnalyticsService analyticsService;

    @GetMapping("/overview")
    public ResponseEntity<AnalyticsOverviewResponse> getOverview() {
        return ResponseEntity.ok(analyticsService.getOverview());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<UserAnalyticsResponse> getUserAnalytics(@PathVariable Long userId) {
        return ResponseEntity.ok(analyticsService.getUserAnalytics(userId));
    }

    @GetMapping("/trends")
    public ResponseEntity<TrendsResponse> getTrends() {
        return ResponseEntity.ok(analyticsService.getTrends());
    }

    @GetMapping("/recommendations/debug/{userId}")
    public ResponseEntity<Map<String, Object>> getRecommendationDebug(@PathVariable Long userId) {
        return ResponseEntity.ok(analyticsService.getRecommendationDebug(userId));
    }
}
