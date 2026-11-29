package com.softlaunch.user.admin;

import com.softlaunch.user.admin.AdminDtos.*;
import com.softlaunch.user.model.User;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/** /api/admin/** (routed by the gateway). Every endpoint checks the admin flag in the database and is audited. */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService admin;
    private final AdminOtp otp;

    public AdminController(AdminService admin, AdminOtp otp) {
        this.admin = admin;
        this.otp = otp;
    }

    /** Admin flag (else 404, so the dashboard's existence isn't revealed) + a recent authenticator code (else 403). */
    private User gate(UUID me, String action, UUID target) {
        User u = admin.requireAdmin(me, action, target);
        otp.requireRecentCode(me);
        return u;
    }

    public record OtpRequest(@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(max = 10) String code) {}

    /** Enter the 6-digit code from your authenticator app: opens the dashboard for 30 minutes. */
    @PostMapping("/otp")
    public void verifyOtp(@RequestHeader("X-User-Id") UUID me, @jakarta.validation.Valid @RequestBody OtpRequest req) {
        admin.requireAdmin(me, "admin_otp", null);
        otp.verify(me, req.code());
    }

    @PostMapping("/otp/signout")
    public void signOutOtp(@RequestHeader("X-User-Id") UUID me) {
        admin.requireAdmin(me, "admin_signout", null);
        otp.signOut(me);
    }

    @GetMapping("/me")
    public Me me(@RequestHeader("X-User-Id") UUID me) {
        User u = gate(me, "open_dashboard", null);
        return new Me(u.getId(), u.getDisplayName());
    }

    @GetMapping("/overview")
    public Overview overview(@RequestHeader("X-User-Id") UUID me, @RequestParam(defaultValue = "1") int days) {
        gate(me, "view_overview", null);
        return admin.overview(days == 7 || days == 30 ? days : 1);
    }

    @GetMapping("/users")
    public UserPage users(@RequestHeader("X-User-Id") UUID me, @RequestParam(defaultValue = "active") String filter,
                          @RequestParam(required = false) String q, @RequestParam(defaultValue = "0") int page) {
        gate(me, "list_users", null);
        return admin.users(filter, q == null ? null : q.substring(0, Math.min(q.length(), 50)), page);
    }

    @GetMapping("/users/{id}")
    public UserRow user(@RequestHeader("X-User-Id") UUID me, @PathVariable UUID id) {
        gate(me, "view_user", id);
        return admin.user(id);
    }

    @PostMapping("/users/{id}/suspend")
    public UserRow suspend(@RequestHeader("X-User-Id") UUID me, @PathVariable UUID id) {
        gate(me, "suspend_user", id);
        return admin.setSuspended(me, id, true);
    }

    @PostMapping("/users/{id}/unsuspend")
    public UserRow unsuspend(@RequestHeader("X-User-Id") UUID me, @PathVariable UUID id) {
        gate(me, "unsuspend_user", id);
        return admin.setSuspended(me, id, false);
    }

    @GetMapping("/feed")
    public List<FeedItem> feed(@RequestHeader("X-User-Id") UUID me) {
        gate(me, "view_feed", null);
        return admin.feed();
    }

    @GetMapping("/audit")
    public List<AuditItem> audit(@RequestHeader("X-User-Id") UUID me) {
        gate(me, "view_audit", null);
        return admin.auditLog();
    }
}
