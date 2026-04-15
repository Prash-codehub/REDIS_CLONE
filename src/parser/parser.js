function parseCommand(input) {
  const parts = input.trim().split(" ");
  const command = parts[0]?.toUpperCase();

  switch (command) {
    case "SET":
      return {
        command,
        key: parts[1],
        value: parts[2],
        ttl: parts[3] === "EX" ? parseInt(parts[4]) : null,
      };

    case "GET":
      return { command, key: parts[1] };

    case "DEL":
      return { command, key: parts[1] };
    case "SUBSCRIBE":
      return {
        command,
        channel: parts[1],
      };

    case "PUBLISH":
      return {
        command,
        channel: parts[1],
        message: parts.slice(2).join(" "),
      };

    default:
      return { command: "UNKNOWN" };
  }
}

module.exports = parseCommand;
