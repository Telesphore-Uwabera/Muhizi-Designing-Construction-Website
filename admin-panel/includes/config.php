<?php
// Database configuration
<<<<<<< HEAD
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
=======
define('DB_SERVER', 'localhost'); 
define('DB_USER', 'root');        
define('DB_PASS', '');            
define('DB_NAME', 'somacvhe_muhizi');     

// Create a connection
$conn = mysqli_connect(DB_SERVER, DB_USER, DB_PASS, DB_NAME);

// Check the connection
if (mysqli_connect_errno()) {
    echo "Failed to connect to MySQL: " . mysqli_connect_error();
    exit; 
}

// Optional: Use UTF-8 encoding for the database connection
mysqli_set_charset($conn, "utf8");

?>
>>>>>>> 020b3c70f498519609bafd2772e24c012d77b89c
