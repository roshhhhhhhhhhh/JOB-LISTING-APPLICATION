package com.xo.supplychain.config;

import com.xo.supplychain.service.DatabaseSeederService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SeedDataRunner implements ApplicationRunner {

    private final DatabaseSeederService databaseSeederService;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Override
    public void run(ApplicationArguments args) {
        if (seedEnabled) {
            databaseSeederService.seedIfDatabaseIsEmpty();
        }
    }
}
