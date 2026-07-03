package com.app.urlshortner.Service;

import com.app.urlshortner.Entity.Details;
import com.app.urlshortner.Repository.DetailsRepo;
import com.google.common.hash.BloomFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class UrlService {

    private final DetailsRepo detailsRepo;

    private final BloomFilter<String> bloomFilter;

    private final RedisCacheService redisCacheService;


    private static final String BASE62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";


    public String findUrl(String code) {

        if (!bloomFilter.mightContain(code)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "URL not found or expired.");
        }

        String cacheKey = "url:"+code;
        String cacheUrl = (String) redisCacheService.get(cacheKey);
        if(cacheUrl!=null){
            return cacheUrl;
        }
        Details details = detailsRepo.findActiveByCode(code, LocalDateTime.now())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "URL not found or expired."));
        String originalUrl = details.getOriginalUrl();
        redisCacheService.save(cacheKey,originalUrl,Duration.ofMinutes(2));
        return originalUrl;
    }


    public String getShortenUrl(String OriginalUrl,String customAlias,LocalDateTime expiresAt) {
        String code;
        boolean isCustom = false;

        if(customAlias!=null && !customAlias.isBlank()) {
            validateCustomAlias(customAlias);
            if(detailsRepo.existsByCode(customAlias)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Custom alias already taken.");
            }
            code = customAlias;
            isCustom = true;
        }else{
            code = generateUniqueCode();
        }
        Details details = Details.builder()
                .code(code)
                .originalUrl(OriginalUrl)
                .expiresAt(expiresAt)
                .customAlias(isCustom)
                .build();
        detailsRepo.save(details);
        bloomFilter.put(code);
        redisCacheService.save("url:"+code,OriginalUrl,Duration.ofMinutes(2));
        return code;
    }

    private String generateUniqueCode() {
        String code;
        do{
            code = randomBase62(7);
        }while(detailsRepo.existsByCode(code));
        return code;
    }

    private String randomBase62(int length){
        StringBuilder sb = new StringBuilder(length);
        ThreadLocalRandom random = ThreadLocalRandom.current();
        for(int i=0;i<length;i++){
            sb.append(BASE62.charAt(random.nextInt(BASE62.length())));
        }
        return sb.toString();
    }

    private void validateCustomAlias(String customAlias) {
        if(!customAlias.matches("^[a-zA-Z0-9_-]{3,20}")){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Alias must be 3–20 chars (a-z, A-Z, 0-9, _, -)");
        }
    }
}
