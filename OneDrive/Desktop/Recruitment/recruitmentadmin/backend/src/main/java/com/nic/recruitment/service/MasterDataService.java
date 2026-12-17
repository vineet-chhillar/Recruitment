
package com.nic.recruitment.service;

import com.nic.recruitment.dto.CategoryMasterDto;
import com.nic.recruitment.dto.LinkMasterDto;
import com.nic.recruitment.repository.MasterDataRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MasterDataService {

    private final MasterDataRepository masterDataRepository;

    public MasterDataService(MasterDataRepository masterDataRepository)
     {

        this.masterDataRepository = masterDataRepository;
    }

    /**
     * Get all recruitment categories.
     */
    public List<CategoryMasterDto> getCategories() {

        return masterDataRepository.getCategories();
    }

    /**
     * Get all recruitment link master URLs.
     */
    public List<LinkMasterDto> getLinks() {

        return masterDataRepository.getLinks();
    }
}
