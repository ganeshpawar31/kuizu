package com.kuizu.service;

import com.kuizu.entity.Admin;
import com.kuizu.repository.AdminRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    @Autowired
    private AdminRepository adminRepository;

    public Admin login(String username, String password) {
        Admin admin = adminRepository.findByUsername(username);
        if (admin != null && admin.getPassword().equals(password)) {
            return admin;
        }
        return null;
    }

    public Admin registerAdmin(String username, String password) {
        Admin existing = adminRepository.findByUsername(username);
        if (existing != null) {
            throw new IllegalArgumentException("Username already exists");
        }
        Admin newAdmin = new Admin();
        newAdmin.setUsername(username);
        newAdmin.setPassword(password);
        return adminRepository.save(newAdmin);
    }
}
