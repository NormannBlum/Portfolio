<?php
/**
 * Contact form endpoint for normann-blum.de.
 *
 * Accepts a JSON payload (sent as text/plain to avoid a CORS preflight) with
 * the fields name, email, message, privacy and the honeypot field website.
 * Every field is validated and escaped before the mail is sent.
 *
 * Compatible with PHP 7.4 and newer.
 */

const ALLOWED_ORIGINS = ['https://normann-blum.de', 'https://www.normann-blum.de'];
const RECIPIENT = 'kontakt@normann-blum.de';
const SENDER = 'noreply@normann-blum.de';

const MAX_BODY_BYTES = 10000;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 1000;

/**
 * Sends a plain-text response with the given status code and stops the script.
 */
function respond(int $status, string $message): void
{
    http_response_code($status);
    header('Content-Type: text/plain; charset=utf-8');
    echo $message;
    exit;
}

/** Counts characters, falling back to bytes when mbstring is missing. */
function textLength(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

/** Removes line breaks so a value can never add extra mail headers. */
function stripLineBreaks(string $value): string
{
    return str_replace(["\r", "\n", "%0a", "%0d"], '', $value);
}

/** Escapes user input for the HTML mail body. */
function escapeHtml(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

// --- CORS: only the own domain may call this endpoint from a browser --------
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    if (!in_array($origin, ALLOWED_ORIGINS, true)) {
        respond(403, 'Origin not allowed');
    }
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}

$method = $_SERVER['REQUEST_METHOD'] ?? '';

if ($method === 'OPTIONS') {
    header('Access-Control-Allow-Methods: POST');
    header('Access-Control-Allow-Headers: Content-Type');
    respond(204, '');
}

if ($method !== 'POST') {
    header('Allow: POST, OPTIONS');
    respond(405, 'Method not allowed');
}

// --- Read and decode the payload --------------------------------------------
$raw = file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1);
if ($raw === false || $raw === '') {
    respond(400, 'Empty request');
}
if (strlen($raw) > MAX_BODY_BYTES) {
    respond(413, 'Request too large');
}

$data = json_decode($raw, true);
if (!is_array($data)) {
    respond(400, 'Invalid JSON');
}

// --- Honeypot: humans never fill the hidden field, bots usually do ----------
$honeypot = $data['website'] ?? '';
if (is_string($honeypot) && trim($honeypot) !== '') {
    // Pretend success so the bot gets no hint that it was detected.
    respond(200, '');
}

// --- Validate the fields ----------------------------------------------------
$name = is_string($data['name'] ?? null) ? trim($data['name']) : '';
$email = is_string($data['email'] ?? null) ? trim($data['email']) : '';
$message = is_string($data['message'] ?? null) ? trim($data['message']) : '';
$privacy = ($data['privacy'] ?? false) === true;

if (textLength($name) < 2 || textLength($name) > MAX_NAME_LENGTH) {
    respond(400, 'Invalid name');
}
if (strlen($email) > MAX_EMAIL_LENGTH || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    respond(400, 'Invalid email');
}
if (textLength($message) < 4 || textLength($message) > MAX_MESSAGE_LENGTH) {
    respond(400, 'Invalid message');
}
if (!$privacy) {
    respond(400, 'Privacy policy not accepted');
}

// --- Build and send the mail ------------------------------------------------
$safeEmail = stripLineBreaks($email);
$subject = 'Contact From <' . $safeEmail . '>';

$body = '<p><strong>Name:</strong> ' . escapeHtml($name) . '<br>'
    . '<strong>E-Mail:</strong> ' . escapeHtml($email) . '</p>'
    . '<p>' . nl2br(escapeHtml($message)) . '</p>';

$headers = [
    'MIME-Version: 1.0',
    'Content-type: text/html; charset=utf-8',
    'From: ' . SENDER,
    'Reply-To: ' . $safeEmail,
];

if (!mail(RECIPIENT, $subject, $body, implode("\r\n", $headers))) {
    respond(500, 'Mail could not be sent');
}

// Empty body on success: older builds of the contact form parse the response
// as JSON, and an empty body is the only answer both old and new builds accept.
respond(200, '');
