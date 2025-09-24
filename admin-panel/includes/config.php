<?php
// Database configuration
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "somacvhe_muhizi";

// Create connection with error handling
try {
    $conn = new mysqli($servername, $username, $password, $dbname);
    
    // Check connection
    if ($conn->connect_error) {
        // If database connection fails, create a mock connection for development
        $conn = null;
        $db_connected = false;
    } else {
        // Set charset to utf8
        $conn->set_charset("utf8");
        $db_connected = true;
    }
} catch (Exception $e) {
    // If database connection fails, set connection to null
    $conn = null;
    $db_connected = false;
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
