
package com.java.healSync.repository;

import com.java.healSync.entity.User;
import com.java.healSync.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
	User findByEmail(String email);
	boolean existsByEmail(String email);
	boolean existsByRole(Role role);
}