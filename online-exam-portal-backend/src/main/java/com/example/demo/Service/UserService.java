package com.example.demo.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.Model.User;
import com.example.demo.Repository.UserRepository;

@Service
public class UserService {
	
	@Autowired
	UserRepository userrepo;
	public User registerUser(User user) {
		return userrepo.save(user);
	}
	
	public User loginUser(String email,String password) {
		System.out.println(email);
		System.out.println(email);
		User user = userrepo.findByEmail(email);
		if(user!=null && user.getPassword().equals(password)) {
			return user;
		}
		return null;
	}
}
