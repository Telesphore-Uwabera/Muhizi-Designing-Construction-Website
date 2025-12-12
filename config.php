<?php
/**
 * Database Configuration File
 * This file handles database connections for both local and hosted environments
 */

// Environment detection
$is_local = (
    $_SERVER['HTTP_HOST'] == 'localhost' || 
    strpos($_SERVER['HTTP_HOST'], 'localhost') !== false ||
    $_SERVER['HTTP_HOST'] == '127.0.0.1' ||
    strpos($_SERVER['HTTP_HOST'], '127.0.0.1') !== false
);

// Database configuration based on environment
if ($is_local) {
    // Local XAMPP configuration
    $db_config = [
        'host' => 'localhost',
        'username' => 'root',
        'password' => '',
        'database' => 'somacvhe_muhizi'
    ];
} else {
    // Hosted server configuration
    // IMPORTANT: Update these values with your hosting provider's database credentials
    $db_config = [
        'host' => 'localhost', // Your hosting database server
        'username' => 'somacvhe_muhizi', // Your hosting database username
        'password' => 'your_hosting_password', // Your hosting database password
        'database' => 'somacvhe_muhizi' // Your hosting database name
    ];
}

// Global variables for backward compatibility
$servername = $db_config['host'];
$username = $db_config['username'];
$password = $db_config['password'];
$dbname = $db_config['database'];

// Create connection with error handling
try {
    $conn = new mysqli($servername, $username, $password, $dbname);
    
    // Check connection
    if ($conn->connect_error) {
        $conn = null;
        $db_connected = false;
        // Log error for debugging
        error_log("Database connection failed: " . $conn->connect_error);
    } else {
        // Set charset to utf8
        $conn->set_charset("utf8");
        $db_connected = true;
    }
} catch (Exception $e) {
    $conn = null;
    $db_connected = false;
    // Log error for debugging
    error_log("Database connection exception: " . $e->getMessage());
}

// Function to safely execute database queries
function safe_query($sql, $params = []) {
    global $conn, $db_connected;
    
    if (!$db_connected || !$conn) {
        return false;
    }
    
    try {
        if (empty($params)) {
            return $conn->query($sql);
        } else {
            $stmt = $conn->prepare($sql);
            if ($stmt) {
                $stmt->bind_param(str_repeat('s', count($params)), ...$params);
                $stmt->execute();
                return $stmt;
            }
        }
    } catch (Exception $e) {
        return false;
    }
    
    return false;
}

// Function to get database connection status
function get_db_status() {
    global $db_connected;
    return $db_connected;
}

// Function to get connection object
function get_db_connection() {
    global $conn;
    return $conn;
}
?>
