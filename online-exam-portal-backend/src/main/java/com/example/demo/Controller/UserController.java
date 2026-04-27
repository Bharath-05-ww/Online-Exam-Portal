package com.example.demo.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Model.User;
import com.example.demo.Service.UserService;

@CrossOrigin(origins="http://localhost:5173")
@RestController
@RequestMapping("/api/users")
public class UserController {
	
	@Autowired
	private UserService userservice;
	@PostMapping("/register")
	public ResponseEntity<User> register(@RequestBody User user) {
		User saveuser = userservice.registerUser(user);
		return ResponseEntity.ok(saveuser);
	}
	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody User user){
		User loggeduser = userservice.loginUser(user.getEmail(),user.getPassword());
		if(loggeduser!=null) {
			return ResponseEntity.ok(loggeduser);
		}
		return ResponseEntity.badRequest().body("Invalid email or password");
	}
}
