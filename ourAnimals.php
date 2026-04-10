<?php
if (isset($_GET['json'])) {
    $mysqli = new mysqli('127.0.0.1', 'root', '', 'adoptiondb', 3306);
    if ($mysqli->connect_error) {
        http_response_code(500);
        echo json_encode(['error' => 'Database connection failed']);
        exit;
    }
    $mysqli->set_charset('utf8mb4');
    $result = $mysqli->query('SELECT petID AS petId, name, type, breed, age, price, details, imageDirectory FROM pets WHERE adoptedById IS NULL ORDER BY petID DESC');
    $pets = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $pets[] = $row;
        }
        $result->free();
    }
    $mysqli->close();
    header('Content-Type: application/json');
    echo json_encode($pets);
    exit;
}

header('Location: ourAnimals.html', true, 302);
exit;
?>
