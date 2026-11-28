// Module 30, Lesson 154: Hashing, passwords and randomness.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m30-hashing-passwords", n: 154, module: 30,
  title: "Hashing, passwords and secure randomness",
  subtitle: "hashlib, why plain hashes are not enough for passwords, salts, pbkdf2 and scrypt, constant-time comparison and the secrets module",
  intro: "Security code looks like ordinary code and fails in extraordinary ways. A password stored with the wrong hash, a token made with the wrong random generator, a comparison that leaks through timing: each works in every test and fails against an attacker. This lesson gives you the right tool for each of these jobs, and the reason that each of the wrong tools is wrong.",
  objectives: ["Use hashlib for checksums, and say what a hash guarantees", "Explain why SHA-256 alone is the wrong way to store passwords", "Hash passwords with a salt and a slow function, pbkdf2_hmac or scrypt", "Compare secrets in constant time", "Generate tokens with secrets, and not with random"],
  parts: [
    part("hash", "What a hash gives you", 3,
      p("A hash function turns any data into a fixed-size fingerprint. The same input always gives the same output, a small change gives a completely different one, and you cannot go backwards. That makes hashes good for checksums, and for finding duplicates. MD5 and SHA-1 are broken for security, since people can construct two inputs with the same hash, so use SHA-256 or better when it matters."),
      code(`import hashlib

print(hashlib.sha256(b"abc").hexdigest()[:16])
print(hashlib.sha256(b"abd").hexdigest()[:16])

digest = hashlib.sha256()
for chunk in (b"a", b"b", b"c"):
    digest.update(chunk)
print(digest.hexdigest() == hashlib.sha256(b"abc").hexdigest())`, `ba7816bf8f01cfea
a52d159f262b2c6d
True`, { filename: "hash_demo.py", note: "Changing one letter changed the whole digest. Feeding the data in pieces gives the same result as hashing it whole, which lets you hash a file of any size, a chunk at a time." }),
    ),
    part("passwords", "Passwords need a salt and a slow hash", 4,
      p("A fast hash is the wrong tool for passwords. An attacker who steals the stored hashes can try billions of guesses a second, and two users with the same password would have the same hash. The fix has two parts. A salt is a random value, different for every user, stored beside the hash, which makes identical passwords differ and ruins precomputed tables. A slow, tunable function, such as pbkdf2_hmac with many iterations, or scrypt, which also needs a lot of memory, makes each guess expensive."),
      code(`import hashlib
import hmac
import os

def hash_password(password, iterations=100_000):
    salt = os.urandom(16)
    key = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, iterations)
    return iterations, salt, key

def check_password(password, stored):
    iterations, salt, key = stored
    attempt = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, iterations)
    return hmac.compare_digest(attempt, key)

stored = hash_password("correct horse")
print(check_password("correct horse", stored), check_password("wrong", stored))
print(len(stored[1]), len(stored[2]))
print(hash_password("same")[2] == hash_password("same")[2])`, `True False
16 32
False`, { filename: "password_demo.py", note: "The same password gave different keys, because each had its own salt. The iteration count is stored too, so that it can be raised later. The iteration count here is only for the demonstration, and current guidance is far higher, so check what the recommendations are today." }),
      code(`import hashlib

salt = b"0123456789abcdef"
key = hashlib.scrypt(b"pw", salt=salt, n=2**10, r=8, p=1)
print(len(key))`, "64", { filename: "scrypt_demo.py", note: "scrypt is in hashlib when Python is built with OpenSSL support. n, r and p set the cost in time and memory. The values here are small, for a quick demonstration." }),
      warn("Do not invent your own scheme", "In a real application, use the password hashing that your framework or a vetted library provides, with parameters from current recommendations. The code above shows the idea, and it is not a policy."),
    ),
    part("compare", "Constant-time comparison and secure randomness", 4,
      p("Comparing secrets with == stops at the first difference, so how long it takes can tell an attacker how many leading bytes were right. hmac.compare_digest takes the same time wherever the difference is. For random values that must not be guessed, such as tokens, reset links and keys, use the secrets module, which draws on the operating system’s secure source. The random module is a predictable generator, and anyone who sees enough of its output can predict the rest."),
      code(`import random
import secrets

token = secrets.token_hex(16)
print(len(token), len(secrets.token_bytes(16)), len(secrets.token_urlsafe(16)) >= 16)
print(secrets.compare_digest("abc", "abc"), secrets.compare_digest("abc", "abd"))

first = random.Random(1)
second = random.Random(1)
print(first.random() == second.random())

alphabet = "abcdefghijklmnopqrstuvwxyz"
code = "".join(secrets.choice(alphabet) for _ in range(8))
print(len(code))`, `32 16 True
True False
True
8`, { filename: "secrets_demo.py", note: "Two generators with the same seed give the same numbers, which is just what makes random wrong for secrets. secrets cannot be seeded, which is the point." }),
      table(["Use"], ["random", "Simulations, games, shuffling, tests: anything where predictability is harmless"], ["secrets", "Tokens, passwords, keys, reset codes, anything an attacker must not guess"], ["os.urandom", "Raw secure random bytes"]),
    ),
  ],
  mistakes: [
    t("Storing a plain SHA-256 of the password", "It is fast to attack. Use a salted slow function, or a library built for it."),
    t("The same salt for every user", "Identical passwords then give identical hashes. Make a new random salt for each."),
    t("Comparing secrets with ==", "It can leak through timing. Use compare_digest."),
    t("Using random for tokens", "It is predictable. Use secrets."),
    t("Using MD5 or SHA-1 for security", "They are broken for that. Use SHA-256 or better."),
  ],
  exercises: [
    ex("predict-hash", "predict", "Same input, same hash", "What does this print?",
      `import hashlib

a = hashlib.sha256(b"x").hexdigest()
b = hashlib.sha256(b"x").hexdigest()
c = hashlib.sha256(b"y").hexdigest()
print(a == b, a == c, len(a))`, "True False 64", ["Deterministic, and 32 bytes in hex."],
      `import hashlib

a = hashlib.sha256(b"x").hexdigest()
b = hashlib.sha256(b"x").hexdigest()
c = hashlib.sha256(b"y").hexdigest()
print(a == b, a == c, len(a))`, "A hash is a function: the same input gives the same output. SHA-256 is 32 bytes, which is 64 hexadecimal characters.", { filename: "e1.py" }),
    ex("predict-salt", "predict", "Salt makes them differ", "What does this print?",
      `import hashlib

def key(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password, salt, 10)

print(key(b"pw", b"a") == key(b"pw", b"a"), key(b"pw", b"a") == key(b"pw", b"b"))`, "True False", ["Different salts, different keys."],
      `import hashlib

def key(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password, salt, 10)

print(key(b"pw", b"a") == key(b"pw", b"a"), key(b"pw", b"a") == key(b"pw", b"b"))`, "The same salt reproduces the key, which is how a password is checked. A different salt gives a different key.", { filename: "e2.py" }),
    ex("fix-compare", "fix", "A leaky comparison", "This compares two secrets with ==. Change it to a constant-time comparison, so that it prints True.",
      `token = b"abc123"
supplied = b"abc123"
print(token == supplied)`, "True", ["hmac has a function for this."],
      `import hmac

token = b"abc123"
supplied = b"abc123"
print(hmac.compare_digest(token, supplied))`, "compare_digest takes the same time whatever the position of the first difference.", { filename: "e3.py" }),
    ex("complete-secrets", "complete", "Make a secure token", "Replace the underscores with the secrets function that makes a random token as a hexadecimal string. It should print 24.",
      `import secrets

print(len(secrets.___(12)))`, "24", ["Twelve bytes make twenty-four hex digits."],
      `import secrets

print(len(secrets.token_hex(12)))`, "token_hex(n) uses n random bytes and gives 2n hexadecimal characters.", { filename: "e4.py" }),
    ex("build-password", "build", "Hash and verify", "Write make_record(password) that returns a dictionary with the keys salt and key, both as hex strings, from a new random 16-byte salt and pbkdf2_hmac with sha256 and 1000 iterations (a low number for the exercise), and verify(password, record) that returns True only for the right password, using compare_digest.",
      `import hashlib
import hmac
import os

def make_record(password):
    ...

def verify(password, record):
    ...

record = make_record("secret")
print(verify("secret", record), verify("Secret", record), record["salt"] != make_record("secret")["salt"])`, "True False True", ["bytes.fromhex turns the hex back into bytes.", "A new salt for each record."],
      `import hashlib
import hmac
import os

ITERATIONS = 1000

def _derive(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)

def make_record(password):
    """Hash a password with a new random salt."""
    salt = os.urandom(16)
    return {"salt": salt.hex(), "key": _derive(password, salt).hex()}

def verify(password, record):
    """Check a password against a record, in constant time."""
    expected = bytes.fromhex(record["key"])
    attempt = _derive(password, bytes.fromhex(record["salt"]))
    return hmac.compare_digest(attempt, expected)

record = make_record("secret")
print(verify("secret", record), verify("Secret", record), record["salt"] != make_record("secret")["salt"])`, "Storing the salt in hex beside the key lets the record be saved as text. A new salt for each record means identical passwords give different records.", { filename: "e5.py", starter: `import hashlib\nimport hmac\nimport os\n\n\ndef make_record(password):\n    """Hash a password with a new random salt."""\n    ...\n\n\ndef verify(password, record):\n    """Check a password against a record, in constant time."""\n    ...`, tests: `def test_right_and_wrong(self):\n    r = ex.make_record("secret")\n    self.assertTrue(ex.verify("secret", r))\n    self.assertFalse(ex.verify("Secret", r))\n\ndef test_salts_differ(self):\n    self.assertNotEqual(ex.make_record("same")["salt"], ex.make_record("same")["salt"])\n    self.assertNotEqual(ex.make_record("same")["key"], ex.make_record("same")["key"])\n\ndef test_record_is_text(self):\n    r = ex.make_record("x")\n    self.assertEqual(set(r), {"salt", "key"})\n    bytes.fromhex(r["salt"])\n    bytes.fromhex(r["key"])\n\ndef test_empty_password(self):\n    r = ex.make_record("")\n    self.assertTrue(ex.verify("", r))\n    self.assertFalse(ex.verify("a", r))` }),
    ex("challenge-file-hash", "challenge", "Hash a file of any size", "Write file_digest(path, algorithm=\"sha256\", chunk=65536) that returns the hex digest of a file, reading it in chunks so that memory use is constant. It must give the same answer as hashing the whole content at once. Use hashlib.new for the algorithm name.",
      `import hashlib
import os
import tempfile

def file_digest(path, algorithm="sha256", chunk=65536):
    ...

path = os.path.join(tempfile.mkdtemp(), "f.bin")
open(path, "wb").write(b"abc" * 100000)
print(file_digest(path) == hashlib.sha256(b"abc" * 100000).hexdigest())`, "True", ["Update the hash with each chunk."],
      `import hashlib
import os
import tempfile

def file_digest(path, algorithm="sha256", chunk=65536):
    """Hex digest of a file, read a chunk at a time."""
    digest = hashlib.new(algorithm)
    with open(path, "rb") as f:
        while block := f.read(chunk):
            digest.update(block)
    return digest.hexdigest()

path = os.path.join(tempfile.mkdtemp(), "f.bin")
open(path, "wb").write(b"abc" * 100000)
print(file_digest(path) == hashlib.sha256(b"abc" * 100000).hexdigest())`, "A hash can be fed in pieces, so a file much bigger than memory can be checked.", { filename: "e6.py", starter: `import hashlib\n\n\ndef file_digest(path, algorithm="sha256", chunk=65536):\n    """Hex digest of a file, read a chunk at a time."""\n    ...`, tests: `def _write(self, data):\n    import os, tempfile\n    path = os.path.join(tempfile.mkdtemp(), "f")\n    open(path, "wb").write(data)\n    return path\n\ndef test_matches_whole(self):\n    import hashlib\n    data = b"abc" * 50000\n    self.assertEqual(ex.file_digest(self._write(data)), hashlib.sha256(data).hexdigest())\n\ndef test_small_chunks(self):\n    import hashlib\n    data = b"hello world"\n    self.assertEqual(ex.file_digest(self._write(data), chunk=3), hashlib.sha256(data).hexdigest())\n\ndef test_other_algorithm(self):\n    import hashlib\n    data = b"x"\n    self.assertEqual(ex.file_digest(self._write(data), "sha1"), hashlib.sha1(data).hexdigest())\n\ndef test_empty(self):\n    import hashlib\n    self.assertEqual(ex.file_digest(self._write(b"")), hashlib.sha256(b"").hexdigest())` }),
  ],
  takeaways: ["A hash is a fixed-size fingerprint: deterministic, one-way, and hard to find collisions for if the algorithm is strong.", "Passwords need a random salt for each user and a slow function, pbkdf2_hmac or scrypt, or a vetted library.", "Compare secrets with compare_digest.", "Use secrets, not random, for anything that must not be guessed.", "Avoid MD5 and SHA-1 for security."],
  next: { id: "m30-tokens-signing", connection: "Next you use HMAC to prove that data came from you, and build a signed token with an expiry." },
  references: [{ title: "hashlib: secure hashes and message digests", author: "Python Software Foundation", url: "https://docs.python.org/3/library/hashlib.html", note: "pbkdf2_hmac, scrypt and the notes on passwords." }, { title: "secrets: generate secure random numbers", author: "Python Software Foundation", url: "https://docs.python.org/3/library/secrets.html", note: "Tokens, and the guidance on random." }, { title: "OWASP Password Storage Cheat Sheet", author: "OWASP", url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html", note: "Current recommendations for parameters." }],
});
