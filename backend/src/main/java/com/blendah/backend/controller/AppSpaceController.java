package com.blendah.backend.controller;

import com.blendah.backend.dto.AppSpaceItemResponse;
import com.blendah.backend.dto.DashboardResponse;
import com.blendah.backend.service.AppSpaceService;
import com.blendah.backend.service.CurrentUserService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/app-space")
@CrossOrigin(origins = "*")
public class AppSpaceController {

    private final AppSpaceService appSpaceService;
    private final CurrentUserService currentUser;

    public AppSpaceController(
            AppSpaceService appSpaceService,
            CurrentUserService currentUser) {

        this.appSpaceService = appSpaceService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public List<AppSpaceItemResponse> myApps() {

        return appSpaceService.getAppSpace(
                currentUser.requireActiveUserId()
        );
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard() {

        return appSpaceService.getDashboard(
                currentUser.requireActiveUserId()
        );
    }

    @PostMapping("/{appId}")
    public ResponseEntity<AppSpaceItemResponse> add(
            @PathVariable Long appId) {

        AppSpaceItemResponse added = appSpaceService.addApp(
                currentUser.requireActiveUserId(),
                appId
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(added);
    }

    @DeleteMapping("/{appId}")
    public ResponseEntity<Void> remove(
            @PathVariable Long appId) {

        appSpaceService.removeApp(
                currentUser.requireActiveUserId(),
                appId
        );

        return ResponseEntity.noContent().build();
    }
}