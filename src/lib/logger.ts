import pino from "pino";
import fs from "fs";
import path from "path";

// Ensure logs directory exists
const logsDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Single log file path
const appLogPath = path.join(logsDir, "app.log");
const fileStream = fs.createWriteStream(appLogPath, { flags: "a" });

// Terminal Color mappings
const COLORS: Record<string, string> = {
  TRACE: "\x1b[90m", // Gray
  DEBUG: "\x1b[36m", // Cyan
  INFO: "\x1b[32m",  // Green
  WARN: "\x1b[33m",  // Yellow
  ERROR: "\x1b[31m", // Red
  FATAL: "\x1b[35m", // Magenta
  RESET: "\x1b[0m",
  DIM: "\x1b[90m",
};

const LEVEL_NAMES: Record<number, string> = {
  10: "TRACE",
  20: "DEBUG",
  30: "INFO",
  40: "WARN",
  50: "ERROR",
  60: "FATAL",
};

/**
 * Formats pino log objects into clean, human-readable text lines.
 */
function formatLogLine(logObj: Record<string, any>, isTerminal: boolean): string {
  const levelNum = typeof logObj.level === "number" ? logObj.level : 30;
  const levelName = LEVEL_NAMES[levelNum] || "INFO";
  
  // Format timestamp (YYYY-MM-DD HH:mm:ss)
  const date = logObj.time ? new Date(logObj.time) : new Date();
  const timestamp = date.toISOString().replace("T", " ").substring(0, 19);

  // Format Level with optional colors
  const color = COLORS[levelName] || COLORS.RESET;
  const levelStr = isTerminal 
    ? `${color}[${levelName.padEnd(5)}]${COLORS.RESET}` 
    : `[${levelName.padEnd(5)}]`;

  // Destructure internal pino fields
  const { level, time, pid, hostname, msg, reqId, req, res, responseTime, err, ...extra } = logObj;

  // Build primary message string
  let messageStr = "";
  if (typeof msg === "string" && msg !== "[object Object]") {
    messageStr = msg;
  } else if (req) {
    messageStr = `Incoming Request: ${req.method} ${req.url}`;
  } else if (res) {
    const timeStr = typeof responseTime === "number" ? ` (${responseTime.toFixed(2)}ms)` : "";
    messageStr = `Request Completed: Status ${res.statusCode}${timeStr}`;
  } else if (err && err.message) {
    messageStr = err.message;
  } else if (typeof msg === "object" && msg !== null) {
    Object.assign(extra, msg);
  }

  // Handle errors
  let errorStr = "";
  if (err) {
    const errStack = err.stack ? `\n${err.stack}` : "";
    if (messageStr !== err.message) {
      errorStr = isTerminal
        ? `\n${COLORS.ERROR}Error: ${err.message || JSON.stringify(err)}${errStack}${COLORS.RESET}`
        : `\nError: ${err.message || JSON.stringify(err)}${errStack}`;
    } else if (errStack) {
      errorStr = isTerminal
        ? `\n${COLORS.ERROR}${errStack}${COLORS.RESET}`
        : `\n${errStack}`;
    }
  }

  // Handle extra JSON object payload if provided
  let jsonPayloadStr = "";
  if (Object.keys(extra).length > 0) {
    const jsonString = JSON.stringify(extra, null, 2);
    jsonPayloadStr = isTerminal
      ? `\n${COLORS.DIM}${jsonString}${COLORS.RESET}`
      : `\n${jsonString}`;
  }

  const dimTimestamp = isTerminal ? `${COLORS.DIM}${timestamp}${COLORS.RESET}` : timestamp;

  return `${dimTimestamp} ${levelStr} ${messageStr}${jsonPayloadStr}${errorStr}\n`;
}

// Custom Pino destination stream to route formatted output to both Terminal & app.log file
const customFormattedStream = {
  write(rawJson: string) {
    try {
      const logObj = JSON.parse(rawJson);
      
      // Print formatted colored line to terminal
      process.stdout.write(formatLogLine(logObj, true));

      // Print clean text line to logs/app.log file
      fileStream.write(formatLogLine(logObj, false));
    } catch {
      process.stdout.write(rawJson);
      fileStream.write(rawJson);
    }
  },
};

export const logger = pino(
  {
    level: process.env.LOG_LEVEL || "info",
  },
  customFormattedStream
);

export default logger;
