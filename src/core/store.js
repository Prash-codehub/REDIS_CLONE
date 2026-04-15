const LRUCache = require("./lru");
const { appendCommand } = require("./persistence");
class Store {
  constructor() {
    this.cache = new LRUCache(3); // limit = 3 keys (for testing)
    this.expiry = new Map();
    this.data = new Map();

    // TTL cleanup
    setInterval(() => {
  const now = Date.now();

  for (let [key, expireAt] of this.expiry.entries()) {
    if (now > expireAt) {
      this.data.delete(key); // 🔥 ADD THIS
      this.cache.map.delete(key);
      this.expiry.delete(key);
    }
  }
}, 5000);
  }

  // const { appendCommand } = require('./persistence');

 set(key, value, ttl, fromLoad = false) {
  if (!key || value === undefined) return "ERROR";

  if (!fromLoad) {
    let cmd = `SET ${key} ${value}`;
    if (ttl) cmd += ` EX ${ttl}`;
    appendCommand(cmd);
  }

  // 🔥 Store actual value
  this.data.set(key, value);

  // 🔥 Track usage in LRU
  this.cache.set(key, true);

  if (ttl) {
    this.expiry.set(key, Date.now() + ttl * 1000);
  } else {
    this.expiry.delete(key);
  }

  return "OK";
}

 get(key) {
  if (!this.data.has(key)) return "(null)";

  const expireAt = this.expiry.get(key);

  if (expireAt && Date.now() > expireAt) {
    this.data.delete(key);
    this.cache.map.delete(key);
    this.expiry.delete(key);
    return "(null)";
  }

  // 🔥 update LRU
  this.cache.get(key);

  return this.data.get(key); // ✅ correct source
}

del(key, fromLoad = false) {
  if (!this.data.has(key)) return 0;

  if (!fromLoad) {
    appendCommand(`DEL ${key}`);
  }

  this.data.delete(key);
  this.expiry.delete(key);

  const node = this.cache.map.get(key);
  if (node) {
    this.cache.removeNode(node);
    this.cache.map.delete(key);
  }

  return 1;
}
}

module.exports = new Store();
