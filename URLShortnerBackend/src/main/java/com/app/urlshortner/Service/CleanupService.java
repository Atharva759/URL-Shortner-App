package com.app.urlshortner.Service;

import com.app.urlshortner.Repository.DetailsRepo;
import jakarta.transaction.Transactional;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class CleanupService {
    private final DetailsRepo detailsRepo;
    public CleanupService(DetailsRepo detailsRepo) {
        this.detailsRepo = detailsRepo;
    }
    @Scheduled(cron = "0 * * * * *")
    @Transactional
    public void cleanupExpiredUrls(){
        detailsRepo.deleteExpired(LocalDateTime.now());
    }
}
