<?php

class WorkerModel
{
  public function __construct(private PDO $db) {}

  public function all(): array
  {
    return $this->db->query(
      "SELECT w.id, w.name, w.surname, w.fathers_name,
              w.phone_number, w.date_of_birth, p.title AS position_title
       FROM Workers AS w
       JOIN Positions AS p ON p.id = w.position_id
       ORDER BY w.surname, w.name, w.id"
    )->fetchAll(PDO::FETCH_ASSOC);
  }
}
