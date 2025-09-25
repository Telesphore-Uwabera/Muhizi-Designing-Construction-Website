<?php
// Database configuration - Flexible for both local and hosted environments
// Check if we're on localhost (XAMPP) or hosted server
if ($_SERVER['HTTP_HOST'] == 'localhost' || strpos($_SERVER['HTTP_HOST'], 'localhost') !== false) {
    // Local XAMPP configuration
    $servername = "localhost";
    $username = "root";
    $password = "";
    $dbname = "somacvhe_muhizi";
} else {
    // Hosted server configuration (adjust these values for your hosting provider)
    $servername = "localhost"; // or your hosting provider's database server
    $username = "somacvhe_muhizi"; // your hosting database username
    $password = "your_hosting_password"; // your hosting database password
    $dbname = "somacvhe_muhizi"; // your hosting database name
}

// Create connection with error handling
try {
    $conn = new mysqli($servername, $username, $password, $dbname);
    
    // Check connection
    if ($conn->connect_error) {
        // If database connection fails, create a mock connection for development
        $conn = null;
        $db_connected = false;
        // Log error for debugging (remove in production)
        error_log("Database connection failed: " . $conn->connect_error);
    } else {
        // Set charset to utf8
        $conn->set_charset("utf8");
        $db_connected = true;
    }
} catch (Exception $e) {
    // If database connection fails, set connection to null
    $conn = null;
    $db_connected = false;
    // Log error for debugging (remove in production)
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
?>
