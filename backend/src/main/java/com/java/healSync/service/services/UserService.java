package com.java.healSync.service.services;

import com.java.healSync.dto.AuthRequestDto;
import com.java.healSync.dto.AuthResponseDto;
import com.java.healSync.dto.UserDto;
import com.java.healSync.entity.User;
import java.util.List;

public interface UserService {
	List<User> getAllUsers();
	User save(UserDto userDto);
	AuthResponseDto authenticateAndGetToken(AuthRequestDto authRequestDto);
	void deleteUser(Long userId);
	boolean updateUser(Long id, User user);
	User getUserByEmail(String email);
}