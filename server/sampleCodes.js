export const SAMPLE_CODES = {
  java: {
    name: "User Service (Java)",
    language: "java",
    code: `package com.codeguard.service;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;

public class UserService {
    
    private UserRepository userRepository;

    // Issue 1: Optional.get() without isPresent check
    public User getUserById(Long id) {
        return userRepository.findById(id).get();
    }

    // Issue 2: Potential SQL Injection vulnerability
    public User findByNameUnsafe(String username) {
        try {
            Connection conn = DriverManager.getConnection("jdbc:mysql://localhost:3306/db", "root", "secret123");
            Statement stmt = conn.createStatement();
            String query = "SELECT * FROM users WHERE name='" + username + "'";
            ResultSet rs = stmt.executeQuery(query);
            if (rs.next()) {
                return new User(rs.getLong("id"), rs.getString("name"));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }

    // Issue 3: N+1 Query problem & resource leak
    public void processAllUsers(List<User> users) {
        for (User user : users) {
            // High complexity and redundant database fetching inside loop
            User detailedUser = userRepository.findById(user.getId()).orElse(null);
            if (detailedUser != null) {
                if (detailedUser.getOrders() != null) {
                    for (Order order : detailedUser.getOrders()) {
                        if (order.getStatus().equals("PENDING")) {
                            System.out.println("Pending order: " + order.getId());
                        }
                    }
                }
            }
        }
    }
}`
  },
  javascript: {
    name: "Auth Controller (JavaScript)",
    language: "javascript",
    code: `const jwt = require('jsonwebtoken');
const db = require('../db');

// Issue 1: Insecure hardcoded JWT secret
const JWT_SECRET = "super_secret_12345_hardcoded";

async function loginUser(req, res) {
    const { username, password } = req.body;

    // Issue 2: Direct string concatenation SQL Injection
    const query = "SELECT * FROM users WHERE username = '" + username + "' AND password = '" + password + "'";
    
    db.query(query, (err, results) => {
        if (err) {
            // Issue 3: Exposing raw error details to client
            return res.status(500).json({ error: err.toString(), trace: err.stack });
        }

        if (results.length > 0) {
            const user = results[0];
            // Issue 4: Storing password hash inside JWT payload
            const token = jwt.sign({ id: user.id, password: user.password }, JWT_SECRET);
            return res.json({ token });
        }

        res.status(401).json({ message: "Invalid credentials" });
    });
}

// Issue 5: Floating unhandled promise rejection
function fetchUserData(userId) {
    return fetch('/api/user/' + userId)
        .then(res => res.json())
        .then(data => console.log(data)); // Missing .catch()
}

module.exports = { loginUser, fetchUserData };`
  },
  python: {
    name: "Data Exporter (Python)",
    language: "python",
    code: `import os
import sqlite3
import pickle

# Issue 1: Command Injection risk via os.system
def export_user_logs(username):
    command = "tar -czf /tmp/" + username + "_logs.tar.gz /var/log/app/" + username
    os.system(command)
    print("Export complete")

# Issue 2: Insecure Deserialization via pickle
def load_user_session(session_data):
    user_obj = pickle.loads(session_data)
    return user_obj

# Issue 3: Unclosed database connection & Bare except
def get_user_email(user_id):
    try:
        conn = sqlite3.connect('app.db')
        cursor = conn.cursor()
        cursor.execute(f"SELECT email FROM users WHERE id = {user_id}")
        row = cursor.fetchone()
        return row[0]
    except:
        # Bare except swallows all errors silently
        return None`
  },
  sql: {
    name: "Analytics Query (SQL)",
    language: "sql",
    code: `-- Issue 1: SELECT * degrades performance and breaks on schema changes
SELECT * 
FROM orders o
LEFT JOIN users u ON o.user_id = u.id
LEFT JOIN payments p ON o.id = p.order_id
-- Issue 2: Missing index filtering and non-sargable LIKE with leading wildcard
WHERE u.email LIKE '%@gmail.com'
  AND YEAR(o.created_at) = 2026;`
  }
};
