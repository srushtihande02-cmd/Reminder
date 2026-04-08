const db = require("../config/db");
const bcrypt = require("bcryptjs");

// Create users table if it doesn't exist
db.query(`
  CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    user_type ENUM('User', 'Caretaker', 'Family Member') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`, (err) => {
  if (err) {
    console.error("Error creating users table:", err);
  } else {
    console.log("✅ Users table ready");
  }
});

exports.createUser = (userData, callback) => {
  const { name, email, password, user_type } = userData;
  
  // Hash password
  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) {
      return callback(err, null);
    }
    
    const query = "INSERT INTO users (name, email, password, user_type) VALUES (?, ?, ?, ?)";
    db.query(query, [name, email, hashedPassword, user_type], callback);
  });
};

exports.getUserByEmail = (email, callback) => {
  const query = "SELECT * FROM users WHERE email = ?";
  db.query(query, [email], callback);
};

exports.getUserById = (id, callback) => {
  const query = "SELECT id, name, email, user_type, created_at FROM users WHERE id = ?";
  db.query(query, [id], callback);
};

exports.verifyPassword = (plainPassword, hashedPassword, callback) => {
  bcrypt.compare(plainPassword, hashedPassword, callback);
};

exports.getAllUsers = (callback) => {
  const query = "SELECT id, name, email, user_type, created_at FROM users ORDER BY name ASC";
  db.query(query, callback);
};
