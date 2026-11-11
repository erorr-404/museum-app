<?php

// TODO: implement CRUD for Exhibits

class ExhibitRead
{
  public function __construct(
    public string $inventory_number,
    public string $title,
    public string $date_received,
    public int $current_location,
    public ?string $description,
    public ?string $historical_period,
    public ?int $preservation_method_id,
    public ?string $preservation_notes,
    public ?string $notes,
    public int $responsible_id,

    public ?string $current_location_title = null,
    public ?string $responsible_name = null,
    public ?string $preservation_method_title = null,
  ) {}
}

class ExhibitCreate
{
  public function __construct(
    public string $inventory_number,
    public string $title,
    public string $date_received,
    public int $current_location_id,
    public ?string $description,
    public ?string $historical_period,
    public ?int $preservation_method_id,
    public ?string $preservation_notes,
    public ?string $notes,
    public int $responsible_id,
  ) {}
}

class ExhibitModel
{
  public function __construct(
    private PDO $db
  ) {}

  public function find(string $inventory_number): ?ExhibitRead
  {
    $stmt = $this->db->prepare(
      "SELECT * FROM Exhibits_view WHERE inventory_number = :inventory_number"
    );

    $stmt->execute(["inventory_number" => $inventory_number]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    return $row === false ? null : $this->fromRow($row);
  }

  /** @return ExhibitRead[] */
  public function all(): array
  {
    $rows = $this
      ->db
      ->query("SELECT * FROM Exhibits_view")
      ->fetchAll(PDO::FETCH_ASSOC);

    return array_map($this->fromRow(...), $rows);
  }

  private function fromRow(array $row): ExhibitRead
  {
    return new ExhibitRead(
      inventory_number: $row['inventory_number'],
      title: $row['title'],
      date_received: $row['date_received'],
      current_location: (int) $row['current_location'],
      description: $row['description'],
      historical_period: $row['historical_period'],
      preservation_method_id: $row['preservation_method_id'] === null
        ? null
        : (int) $row['preservation_method_id'],
      preservation_notes: $row['preservation_notes'],
      notes: $row['notes'],
      responsible_id: (int) $row['responsible_id'],

      current_location_title: $row['current_location_title'] ?? null,
      responsible_name: $row['responsible_name'] ?? null,
      preservation_method_title: $row['preservation_method_title'] ?? null,
    );
  }
}

// Використання:
// $db = Database::connect();
// $exhibits = new ExhibitModel($db);
// $allExhibits = $exhibits->all();
// $exhibit = $exhibits->find('МУЗ-0001');
