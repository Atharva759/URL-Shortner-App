package com.app.urlshortner.Configuration;

import com.app.urlshortner.Repository.DetailsRepo;
import com.google.common.hash.BloomFilter;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

@Component
public class BloomFilterInitializer {

    private final DetailsRepo detailsRepo;
    private final BloomFilter<String>  bloomFilter;

    public BloomFilterInitializer(
            DetailsRepo detailsRepo,
            BloomFilter<String> bloomFilter) {
        this.detailsRepo = detailsRepo;
        this.bloomFilter = bloomFilter;
    }

    @PostConstruct
    public void loadExistingCodes() {

        detailsRepo.findAll()
                .forEach(details ->
                        bloomFilter.put(details.getCode()));

        System.out.println("Bloom Filter initialized with "
                + detailsRepo.count() + " URLs");
    }
}
