<?php
/**
 * Insta Care bookings API (PHP 7.4+, SQLite through PDO).
 *
 * The database lives OUTSIDE the web folder, in ../instacare-private next to
 * the site's document root (or in $INSTACARE_DATA), so it can never be
 * downloaded from the website. This file holds no secrets.
 *
 * Public:  session, taken, book, setup (one-time link), login
 * Staff:   list, save, delete, password, logout
 */
declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

const COOKIE = 'instacare_staff';
const SESSION_HOURS = 12;
const OPENING = '2027-01-01';
const SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];
const FRIDAY_FROM = '14:00'; // the clinic opens at 2 PM on Fridays
const STATUSES = ['new', 'confirmed', 'attended', 'no_show', 'cancelled'];
const OUTCOMES = ['booked', 'awaiting', 'no_reply', 'not_interested', 'price', 'time', 'other'];
/** Chronic conditions a patient can tick; keep in step with src/data/health.ts. 'none' stands alone. */
const CONDITIONS = ['none', 'diabetes', 'hypertension', 'heart', 'asthma', 'thyroid', 'kidney', 'liver', 'blood', 'epilepsy', 'other'];
const MIN_PASSWORD = 10;

/** API field => database column */
const BOOKING = [
    'id' => 'id', 'createdAt' => 'created_at', 'name' => 'name', 'phone' => 'phone', 'specialtyId' => 'specialty_id',
    'doctorId' => 'doctor_id', 'date' => 'date', 'slot' => 'slot', 'firstVisit' => 'first_visit', 'notes' => 'notes',
    'source' => 'source', 'status' => 'status', 'reminderSent' => 'reminder_sent', 'groupId' => 'group_id', 'packageId' => 'package_id',
    'conditions' => 'conditions', 'pregnant' => 'pregnant',
];
const ENQUIRY = [
    'id' => 'id', 'createdAt' => 'created_at', 'name' => 'name', 'phone' => 'phone', 'specialtyId' => 'specialty_id',
    'source' => 'source', 'firstTime' => 'first_time', 'responseMinutes' => 'response_minutes', 'outcome' => 'outcome',
    'booked' => 'booked', 'appointment' => 'appointment', 'attended' => 'attended', 'followUp24h' => 'follow_up_24h',
    'reminderDayBefore' => 'reminder_day_before', 'reviewRequested' => 'review_requested', 'referralAsked' => 'referral_asked', 'notes' => 'notes',
];
const BOOLS = ['firstVisit', 'reminderSent', 'firstTime', 'booked', 'attended', 'followUp24h', 'reminderDayBefore', 'reviewRequested', 'referralAsked', 'pregnant'];

final class Fail extends Exception
{
    public int $http;
    public function __construct(int $http, string $code) { parent::__construct($code); $this->http = $http; }
}

function out(array $data, int $http = 200): void
{
    http_response_code($http);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function dataDir(): string
{
    $dir = getenv('INSTACARE_DATA') ?: dirname(__DIR__, 2) . '/instacare-private';
    if (!is_dir($dir) && !mkdir($dir, 0700, true) && !is_dir($dir)) throw new RuntimeException('no data folder');
    return $dir;
}

function db(): PDO
{
    static $db = null;
    if ($db) return $db;
    $file = dataDir() . '/clinic.sqlite';
    $db = new PDO('sqlite:' . $file, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $db->exec('PRAGMA busy_timeout = 5000');
    if ((int) $db->query('PRAGMA user_version')->fetchColumn() < 1) {
        @chmod($file, 0600);
        $db->exec('
            CREATE TABLE IF NOT EXISTS bookings (
                id TEXT PRIMARY KEY, ref TEXT, created_at TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL,
                specialty_id TEXT NOT NULL, doctor_id TEXT, date TEXT NOT NULL, slot TEXT NOT NULL,
                first_visit INTEGER NOT NULL DEFAULT 1, notes TEXT, source TEXT NOT NULL, status TEXT NOT NULL,
                reminder_sent INTEGER NOT NULL DEFAULT 0, group_id TEXT, package_id TEXT);
            CREATE INDEX IF NOT EXISTS bookings_day ON bookings (date, specialty_id, slot);
            CREATE INDEX IF NOT EXISTS bookings_ref ON bookings (ref);
            CREATE TABLE IF NOT EXISTS enquiries (
                id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL,
                specialty_id TEXT NOT NULL, source TEXT NOT NULL, first_time INTEGER NOT NULL DEFAULT 1,
                response_minutes INTEGER, outcome TEXT NOT NULL, booked INTEGER NOT NULL DEFAULT 0, appointment TEXT,
                attended INTEGER, follow_up_24h INTEGER NOT NULL DEFAULT 0, reminder_day_before INTEGER NOT NULL DEFAULT 0,
                review_requested INTEGER NOT NULL DEFAULT 0, referral_asked INTEGER NOT NULL DEFAULT 0, notes TEXT);
            CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL);
            CREATE TABLE IF NOT EXISTS hits (kind TEXT NOT NULL, who TEXT NOT NULL, at INTEGER NOT NULL);
            CREATE INDEX IF NOT EXISTS hits_who ON hits (kind, who, at);
            CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
            PRAGMA user_version = 1;
        ');
    }
    if ((int) $db->query('PRAGMA user_version')->fetchColumn() < 2) {
        locked(function () use ($db) {
            // Another request may have upgraded while this one waited for the lock.
            if ((int) $db->query('PRAGMA user_version')->fetchColumn() >= 2) return;
            $db->exec('ALTER TABLE bookings ADD COLUMN conditions TEXT');
            $db->exec('ALTER TABLE bookings ADD COLUMN pregnant INTEGER NOT NULL DEFAULT 0');
            $db->exec('PRAGMA user_version = 2');
        });
    }
    return $db;
}

function run(string $sql, array $args = []): PDOStatement
{
    $st = db()->prepare($sql);
    $st->execute($args);
    return $st;
}

/** Runs $fn while holding the write lock, so two requests can never interleave. */
function locked(callable $fn)
{
    db()->exec('BEGIN IMMEDIATE');
    try {
        $r = $fn();
        db()->exec('COMMIT');
        return $r;
    } catch (Throwable $e) {
        db()->exec('ROLLBACK');
        throw $e;
    }
}

function meta(string $k): ?string
{
    $v = run('SELECT v FROM meta WHERE k = ?', [$k])->fetchColumn();
    return $v === false ? null : (string) $v;
}

function setMeta(string $k, string $v): void { run('REPLACE INTO meta (k, v) VALUES (?, ?)', [$k, $v]); }

// ---------------------------------------------------------------- abuse limits

function countHits(string $kind, string $who, int $seconds): int
{
    return (int) run('SELECT COUNT(*) FROM hits WHERE kind = ? AND who = ? AND at > ?', [$kind, hash('sha256', $who), time() - $seconds])->fetchColumn();
}

function addHit(string $kind, string $who): void
{
    run('DELETE FROM hits WHERE at < ?', [time() - 86400]);
    run('INSERT INTO hits (kind, who, at) VALUES (?, ?, ?)', [$kind, hash('sha256', $who), time()]);
}

function ip(): string { return $_SERVER['REMOTE_ADDR'] ?? ''; }

// ---------------------------------------------------------------- staff session

function secure(): bool { return !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'; }

function sendCookie(string $value, int $expires): void
{
    setcookie(COOKIE, $value, ['expires' => $expires, 'path' => '/', 'secure' => secure(), 'httponly' => true, 'samesite' => 'Strict']);
}

function startSession(): void
{
    $token = bin2hex(random_bytes(32));
    $expires = time() + SESSION_HOURS * 3600;
    run('DELETE FROM sessions WHERE expires < ?', [time()]);
    run('INSERT INTO sessions (token, expires) VALUES (?, ?)', [hash('sha256', $token), $expires]);
    sendCookie($token, $expires);
}

function isStaff(): bool
{
    $t = $_COOKIE[COOKIE] ?? '';
    return is_string($t) && $t !== '' && run('SELECT 1 FROM sessions WHERE token = ? AND expires > ?', [hash('sha256', $t), time()])->fetchColumn() !== false;
}

function requireStaff(): void { if (!isStaff()) throw new Fail(401, 'login'); }

function checkNewPassword($p): string
{
    if (!is_string($p) || mb_strlen($p) < MIN_PASSWORD || strlen($p) > 200) throw new Fail(422, 'password');
    return password_hash($p, PASSWORD_DEFAULT);
}

/**
 * A single-use setup link. setup.json is placed in the private folder by whoever
 * runs the site: {"hash": sha256 of the link's code, "expires": unix time}.
 */
function setupValid($code): bool
{
    $f = dataDir() . '/setup.json';
    if (!is_string($code) || $code === '' || !is_file($f)) return false;
    $s = json_decode((string) file_get_contents($f), true);
    return is_array($s) && is_string($s['hash'] ?? null) && (int) ($s['expires'] ?? 0) > time() && hash_equals($s['hash'], hash('sha256', $code));
}

// ---------------------------------------------------------------- validation

function text($v, int $max, bool $required = false): ?string
{
    if ($v !== null && !is_string($v)) throw new Fail(422, 'invalid');
    $v = trim((string) $v);
    if ($v === '' && $required) throw new Fail(422, 'invalid');
    if (mb_strlen($v) > $max) throw new Fail(422, 'invalid');
    return $v === '' ? null : $v;
}

function slug($v, bool $required = false): ?string
{
    if (($v === null || $v === '') && !$required) return null;
    if (!is_string($v) || !preg_match('/^[A-Za-z0-9_-]{1,40}$/D', $v)) throw new Fail(422, 'invalid');
    return $v;
}

function day($v): string
{
    if (!is_string($v) || !preg_match('/^(\d{4})-(\d\d)-(\d\d)$/D', $v, $m) || !checkdate((int) $m[2], (int) $m[3], (int) $m[1])) throw new Fail(422, 'date');
    return $v;
}

function clinicNow(): DateTimeImmutable { return new DateTimeImmutable('now', new DateTimeZone('Africa/Cairo')); }

/** A list of known condition ids, stored as "diabetes,heart"; null when nothing was ticked. */
function conditions($v): ?string
{
    if ($v === null || $v === []) return null;
    if (!is_array($v) || count($v) > count(CONDITIONS)) throw new Fail(422, 'invalid');
    foreach ($v as $c) if (!in_array($c, CONDITIONS, true)) throw new Fail(422, 'invalid');
    $v = array_values(array_unique($v));
    if (count($v) > 1 && in_array('none', $v, true)) throw new Fail(422, 'invalid');
    return implode(',', $v);
}

function toApi(array $row, array $map): array
{
    $o = [];
    foreach ($map as $field => $col) {
        $v = $row[$col];
        if ($v === null) { if ($field === 'attended' || $field === 'responseMinutes') $o[$field] = null; continue; }
        if ($field === 'conditions') { $o[$field] = explode(',', $v); continue; }
        $o[$field] = in_array($field, BOOLS, true) ? (bool) $v : ($field === 'responseMinutes' ? (int) $v : $v);
    }
    return $o;
}

/** Validates the fields present in a dashboard record and returns column => value. */
function cleanRecord(array $in, array $map): array
{
    $c = [];
    foreach ($in as $f => $v) {
        if (!isset($map[$f]) || $f === 'id') continue;
        if ($f === 'attended' && $v === null) $x = null;
        elseif (in_array($f, BOOLS, true)) $x = $v ? 1 : 0;
        elseif ($f === 'status') { if (!in_array($v, STATUSES, true)) throw new Fail(422, 'invalid'); $x = $v; }
        elseif ($f === 'outcome') { if (!in_array($v, OUTCOMES, true)) throw new Fail(422, 'invalid'); $x = $v; }
        elseif ($f === 'date') $x = day($v);
        elseif ($f === 'slot') { if (!is_string($v) || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/D', $v)) throw new Fail(422, 'invalid'); $x = $v; }
        elseif ($f === 'responseMinutes') $x = $v === null ? null : max(0, min(100000, (int) $v));
        elseif (in_array($f, ['doctorId', 'groupId', 'packageId'], true)) $x = slug($v);
        elseif ($f === 'specialtyId') $x = slug($v, true);
        elseif ($f === 'conditions') $x = conditions($v);
        elseif ($f === 'notes') $x = text($v, 1000);
        elseif ($f === 'appointment') $x = text($v, 40);
        else $x = text($v, 120, true); // name, phone, source, createdAt
        $c[$map[$f]] = $x;
    }
    return $c;
}

// ---------------------------------------------------------------- actions

function takenOn(string $date): array
{
    return run("SELECT specialty_id AS specialtyId, doctor_id AS doctorId, slot FROM bookings WHERE date = ? AND status <> 'cancelled'", [$date])->fetchAll();
}

function book(array $in): array
{
    // Hidden field that people never see; only bots fill it in.
    if (!empty($in['website'])) throw new Fail(422, 'invalid');

    $name = text($in['name'] ?? null, 120);
    if ($name === null) throw new Fail(422, 'name');
    $phone = is_string($in['phone'] ?? null) ? preg_replace('/\s+/', '', $in['phone']) : '';
    if (!preg_match('/^01[0125]\d{8}$/D', $phone)) throw new Fail(422, 'phone');
    $ref = slug($in['ref'] ?? null, true);
    $notes = text($in['notes'] ?? null, 1000);
    $conditions = conditions($in['conditions'] ?? null);
    $package = slug($in['packageId'] ?? null);
    $date = day($in['date'] ?? null);

    $now = clinicNow();
    $first = max(OPENING, $now->format('Y-m-d'));
    if ($date < $first || $date > (new DateTimeImmutable($first))->modify('+120 days')->format('Y-m-d')) throw new Fail(422, 'date');

    $visits = $in['visits'] ?? null;
    if (!is_array($visits) || !$visits || count($visits) > 10) throw new Fail(422, 'invalid');
    $clean = [];
    foreach ($visits as $v) {
        if (!is_array($v)) throw new Fail(422, 'invalid');
        $sp = slug($v['specialtyId'] ?? null, true);
        $slot = $v['slot'] ?? null;
        if (!in_array($slot, SLOTS, true) || isset($clean[$sp]) || in_array($slot, array_column($clean, 'slot'), true)) throw new Fail(422, 'invalid');
        if ($slot < FRIDAY_FROM && (new DateTimeImmutable($date))->format('N') === '5') throw new Fail(422, 'invalid');
        if ($date === $now->format('Y-m-d') && $slot <= $now->format('H:i')) throw new Fail(409, 'taken');
        $clean[$sp] = ['specialtyId' => $sp, 'doctorId' => slug($v['doctorId'] ?? null), 'slot' => $slot];
    }

    return locked(function () use ($in, $name, $phone, $ref, $notes, $conditions, $package, $date, $clean) {
        // The same request sent again (lost connection, double tap) returns the first result.
        $same = run('SELECT * FROM bookings WHERE ref = ? AND phone = ?', [$ref, $phone])->fetchAll();
        if ($same) return array_map(fn ($r) => toApi($r, BOOKING), $same);

        // Mobile networks share addresses between many people, so the per-address limit is generous.
        if (countHits('book', ip(), 3600) >= 40 || countHits('book-phone', $phone, 86400) >= 6) throw new Fail(429, 'busy');

        foreach (takenOn($date) as $t) {
            $v = $clean[$t['specialtyId']] ?? null;
            if ($v && $v['slot'] === $t['slot'] && (!$v['doctorId'] || !$t['doctorId'] || $v['doctorId'] === $t['doctorId'])) throw new Fail(409, 'taken');
        }

        $group = count($clean) > 1 ? 'g' . bin2hex(random_bytes(6)) : null;
        $made = [];
        foreach ($clean as $v) {
            $row = [
                'id' => bin2hex(random_bytes(8)), 'ref' => $ref, 'created_at' => gmdate('Y-m-d\TH:i:s\Z'), 'name' => $name, 'phone' => $phone,
                'specialty_id' => $v['specialtyId'], 'doctor_id' => $v['doctorId'], 'date' => $date, 'slot' => $v['slot'],
                'first_visit' => empty($in['firstVisit']) ? 0 : 1, 'notes' => $notes, 'source' => 'الموقع', 'status' => 'new',
                'reminder_sent' => 0, 'group_id' => $group, 'package_id' => $package,
                'conditions' => $conditions, 'pregnant' => empty($in['pregnant']) ? 0 : 1,
            ];
            insert('bookings', $row);
            $made[] = toApi($row, BOOKING);
        }
        addHit('book', ip());
        addHit('book-phone', $phone);
        return $made;
    });
}

function insert(string $table, array $row): void
{
    run("INSERT INTO $table (" . implode(', ', array_keys($row)) . ') VALUES (' . implode(', ', array_fill(0, count($row), '?')) . ')', array_values($row));
}

function table(array $in): array
{
    $t = $in['table'] ?? '';
    if ($t === 'bookings') return ['bookings', BOOKING];
    if ($t === 'enquiries') return ['enquiries', ENQUIRY];
    throw new Fail(422, 'invalid');
}

/** Adds a record, or changes only the fields that were sent, so two people can work at once. */
function save(array $in): void
{
    [$table, $map] = table($in);
    $item = $in['item'] ?? null;
    if (!is_array($item)) throw new Fail(422, 'invalid');
    $id = slug($item['id'] ?? null, true);
    $cols = cleanRecord($item, $map);
    locked(function () use ($table, $id, $cols, $in) {
        if (run("SELECT 1 FROM $table WHERE id = ?", [$id])->fetchColumn() !== false) {
            if ($cols) run("UPDATE $table SET " . implode(', ', array_map(fn ($c) => "$c = ?", array_keys($cols))) . ' WHERE id = ?', array_merge(array_values($cols), [$id]));
            return;
        }
        if (empty($in['create'])) throw new Fail(404, 'missing'); // deleted by someone else meanwhile
        $need = $table === 'bookings' ? ['created_at', 'name', 'phone', 'specialty_id', 'date', 'slot', 'source', 'status'] : ['created_at', 'name', 'phone', 'specialty_id', 'source', 'outcome'];
        foreach ($need as $c) if (!isset($cols[$c])) throw new Fail(422, 'invalid');
        insert($table, ['id' => $id] + $cols);
    });
}

/** One copy of the database per day, the last 14 kept, in the same private folder. */
function backup(): void
{
    $dir = dataDir() . '/backups';
    $file = $dir . '/clinic-' . clinicNow()->format('Y-m-d') . '.sqlite';
    if (is_file($file)) return;
    if (!is_dir($dir)) mkdir($dir, 0700, true);
    locked(function () use ($file) { copy(dataDir() . '/clinic.sqlite', $file); @chmod($file, 0600); });
    $all = glob($dir . '/clinic-*.sqlite') ?: [];
    sort($all);
    foreach (array_slice($all, 0, -14) as $old) unlink($old);
}

function login(array $in): void
{
    if (countHits('login', ip(), 900) >= 8 || countHits('login', '*', 3600) >= 200) throw new Fail(429, 'busy');
    $hash = meta('password');
    if ($hash === null) throw new Fail(409, 'setup');
    $p = $in['password'] ?? '';
    if (!is_string($p) || !password_verify($p, $hash)) {
        addHit('login', ip());
        addHit('login', '*');
        throw new Fail(403, 'wrong');
    }
    startSession();
}

function handle(string $action, string $method): array
{
    if ($method === 'GET') {
        switch ($action) {
            case 'session': return ['staff' => isStaff(), 'ready' => meta('password') !== null];
            case 'taken': return ['taken' => takenOn(day($_GET['date'] ?? null))];
            case 'list':
                requireStaff();
                try { backup(); } catch (Throwable $e) { error_log('instacare backup: ' . $e->getMessage()); }
                return [
                    'bookings' => array_map(fn ($r) => toApi($r, BOOKING), run('SELECT * FROM bookings ORDER BY created_at DESC')->fetchAll()),
                    'enquiries' => array_map(fn ($r) => toApi($r, ENQUIRY), run('SELECT * FROM enquiries ORDER BY created_at DESC')->fetchAll()),
                ];
        }
        throw new Fail(404, 'unknown');
    }
    if ($method !== 'POST') throw new Fail(405, 'method');

    // Other websites cannot send this content type here without the browser asking first (and we never allow it).
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) throw new Fail(415, 'type');
    $raw = (string) file_get_contents('php://input', false, null, 0, 20001);
    $in = strlen($raw) > 20000 ? null : json_decode($raw, true);
    if (!is_array($in)) throw new Fail(422, 'invalid');

    switch ($action) {
        case 'book': return ['bookings' => book($in)];
        case 'login': login($in); return ['ok' => true];
        case 'setup':
            if (countHits('login', ip(), 900) >= 8) throw new Fail(429, 'busy');
            if (!setupValid($in['code'] ?? null)) { addHit('login', ip()); throw new Fail(403, 'link'); }
            $hash = checkNewPassword($in['password'] ?? null);
            if (!unlink(dataDir() . '/setup.json')) throw new RuntimeException('setup.json not removable');
            setMeta('password', $hash);
            run('DELETE FROM sessions');
            startSession();
            return ['ok' => true];
        case 'logout':
            if (is_string($_COOKIE[COOKIE] ?? null)) run('DELETE FROM sessions WHERE token = ?', [hash('sha256', $_COOKIE[COOKIE])]);
            sendCookie('', 1);
            return ['ok' => true];
    }

    requireStaff();
    switch ($action) {
        case 'save': save($in); return ['ok' => true];
        case 'delete':
            [$table] = table($in);
            run("DELETE FROM $table WHERE id = ?", [slug($in['id'] ?? null, true)]);
            return ['ok' => true];
        case 'password':
            if (countHits('login', ip(), 900) >= 8) throw new Fail(429, 'busy');
            if (!is_string($in['current'] ?? null) || !password_verify($in['current'], (string) meta('password'))) { addHit('login', ip()); throw new Fail(403, 'wrong'); }
            setMeta('password', checkNewPassword($in['password'] ?? null));
            run('DELETE FROM sessions');
            startSession();
            return ['ok' => true];
    }
    throw new Fail(404, 'unknown');
}

try {
    $action = $_GET['a'] ?? '';
    out(handle(is_string($action) ? $action : '', $_SERVER['REQUEST_METHOD'] ?? 'GET'));
} catch (Fail $e) {
    out(['error' => $e->getMessage()], $e->http);
} catch (Throwable $e) {
    error_log('instacare api: ' . $e->getMessage());
    out(['error' => 'server'], 500);
}
