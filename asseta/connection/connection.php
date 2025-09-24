<?php 
    $server="localhost";
    $user="root";
    $pass="";
<<<<<<< HEAD
    $db="somacvhe_muhizi";
=======
    $db="stock";
>>>>>>> 020b3c70f498519609bafd2772e24c012d77b89c
    # Connection...
    $con=mysqli_connect($server,$user,$pass,$db);
    if (!$con) {
        ?>
        <script type="text/javascript">
            alert("Not Connected to server");
        </script>
        <?php
    }
?>