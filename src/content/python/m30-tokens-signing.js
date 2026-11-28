// Module 30, Lesson 155: HMAC, signed tokens and expiry.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m30-tokens-signing", n: 155, module: 30,
  title: "Proving where data came from: HMAC, signed tokens and expiry",
  subtitle: "Message authentication, hmac, signing and verifying data, tokens with an expiry time, replay and key handling",
  intro: "When data leaves your program and comes back, as a cookie, a link in an email or a field in a form, nothing stops the other side from changing it. A message authentication code, an HMAC, solves that: it is a short value computed from the data and a secret key, which only the holder of the key can make. If the data or the code was changed, the check fails. This lesson builds a small signed token, with an expiry, and names the things that can still go wrong.",
  objectives: ["Compute and verify an HMAC", "Explain what a signature proves, and what it does not", "Build a token that carries data, a signature and an expiry", "Reject expired, tampered and malformed tokens", "Handle keys safely"],
  parts: [
    part("hmac", "HMAC: data plus a key", 3,
      p("hmac.new(key, message, hashlib.sha256).digest() mixes the key and the message, and gives a fixed-size code. Without the key, nobody can produce the right code for a message, or change a message and keep the code valid. Always verify with hmac.compare_digest. Note that a signature proves the data was not changed, and that it came from a holder of the key. It does not hide the data: anyone can read a signed message."),
      code(`import hashlib
import hmac

key = b"server-secret"
message = b"user=ada;role=reader"
tag = hmac.new(key, message, hashlib.sha256).digest()
print(len(tag))

def valid(message, tag, key):
    expected = hmac.new(key, message, hashlib.sha256).digest()
    return hmac.compare_digest(tag, expected)

print(valid(message, tag, key))
print(valid(b"user=ada;role=admin", tag, key))
print(valid(message, tag, b"other-key"))`, `32
True
False
False`, { filename: "hmac_demo.py", note: "Changing the role, or using another key, made the check fail. Neither change could be hidden without the key." }),
    ),
    part("token", "A signed token with an expiry", 4,
      p("A token can carry its data, a time after which it is no longer valid, and a signature over both. The format here is the payload as JSON, encoded as URL-safe text, a dot, and the signature, also encoded. To verify, split at the dot, check the signature first, and only then parse the payload and look at the expiry. Check the signature before trusting anything inside the token, including the expiry."),
      code(`import base64
import hashlib
import hmac
import json
import time

def b64(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

def unb64(text):
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))

def sign(data, key, lifetime, now=None):
    now = time.time() if now is None else now
    payload = json.dumps({**data, "exp": now + lifetime}, sort_keys=True).encode()
    tag = hmac.new(key, payload, hashlib.sha256).digest()
    return b64(payload) + "." + b64(tag)

def verify(token, key, now=None):
    now = time.time() if now is None else now
    try:
        payload_text, tag_text = token.split(".")
        payload, tag = unb64(payload_text), unb64(tag_text)
    except ValueError:
        raise ValueError("malformed token") from None
    expected = hmac.new(key, payload, hashlib.sha256).digest()
    if not hmac.compare_digest(tag, expected):
        raise ValueError("bad signature")
    data = json.loads(payload)
    if now >= data["exp"]:
        raise ValueError("expired")
    return data

key = b"server-secret"
token = sign({"user": "ada"}, key, lifetime=60, now=1000)
print(verify(token, key, now=1030))
for label, attempt in [("late", lambda: verify(token, key, now=1100)),
                       ("wrong key", lambda: verify(token, b"x", now=1030)),
                       ("garbage", lambda: verify("not-a-token", key, now=1030))]:
    try:
        attempt()
    except ValueError as error:
        print(label, "->", error)`, `{'exp': 1060, 'user': 'ada'}
late -> expired
wrong key -> bad signature
garbage -> malformed token`, { filename: "signed_token.py", note: "The time is a parameter, so that the example is deterministic, and a test can try any moment. Without the key, an attacker cannot produce a valid token, and cannot move the expiry." }),
    ),
    part("limits", "What a signature does not do", 4,
      ul(
        t("It does not hide data", "The payload is only encoded. Do not put secrets in it, or encrypt it with a vetted library."),
        t("It does not stop replay", "A valid token can be sent again until it expires. Keep lifetimes short, and for one-time actions, remember the used identifiers."),
        t("It does not allow revocation by itself", "A token stays valid until its expiry. Keep a list of revoked identifiers, or use short lives."),
        t("The key is everything", "Whoever has the key can make any token. Keep it out of source code, load it from the environment or a secret store, make it long and random, and be able to rotate it."),
        t("Use standards when others must read tokens", "If tokens cross systems, use a standard format such as JWT with a well-tested library, and do not invent your own."),
      ),
      code(`import hashlib
import hmac

def tag(key, message):
    return hmac.new(key, message, hashlib.sha256).hexdigest()

def rotate_verify(message, supplied, keys):
    return any(hmac.compare_digest(supplied, tag(key, message)) for key in keys)

old, new = b"key-2023", b"key-2024"
signed_with_old = tag(old, b"data")
print(rotate_verify(b"data", signed_with_old, [new, old]))
print(rotate_verify(b"data", signed_with_old, [new]))`, `True
False`, { filename: "key_rotation.py", note: "Accepting a list of keys, the newest first, lets you start signing with a new key while old tokens remain valid until they expire, and then drop the old key." }),
    ),
  ],
  mistakes: [
    t("Verifying with ==", "It can leak through timing. Use compare_digest."),
    t("Reading the payload before checking the signature", "An attacker controls it. Verify first."),
    t("Putting secrets in a signed token", "It is signed, and not encrypted. Anyone can read it."),
    t("A short or guessable key", "The key must be long and random. Make it with secrets.token_bytes."),
    t("Keys in the source code", "They end up in repositories. Load them from the environment or a secret store."),
  ],
  exercises: [
    ex("predict-tag", "predict", "A changed message", "What does this print?",
      `import hashlib
import hmac

k = b"k"
t1 = hmac.new(k, b"a", hashlib.sha256).digest()
t2 = hmac.new(k, b"b", hashlib.sha256).digest()
print(t1 == t2, len(t1))`, "False 32", ["A different message gives a different tag."],
      `import hashlib
import hmac

k = b"k"
t1 = hmac.new(k, b"a", hashlib.sha256).digest()
t2 = hmac.new(k, b"b", hashlib.sha256).digest()
print(t1 == t2, len(t1))`, "The tag depends on every byte of the message, and SHA-256 gives 32 bytes.", { filename: "e1.py" }),
    ex("predict-key", "predict", "A different key", "What does this print?",
      `import hashlib
import hmac

def tag(key):
    return hmac.new(key, b"m", hashlib.sha256).hexdigest()

print(tag(b"one") == tag(b"one"), tag(b"one") == tag(b"two"))`, "True False", ["The key is part of the input."],
      `import hashlib
import hmac

def tag(key):
    return hmac.new(key, b"m", hashlib.sha256).hexdigest()

print(tag(b"one") == tag(b"one"), tag(b"one") == tag(b"two"))`, "Only the same key gives the same tag, which is why the key proves where the data came from.", { filename: "e2.py" }),
    ex("fix-order", "fix", "Trusting the payload first", "This checks the expiry before it checks the signature, so an attacker can choose the expiry. Reorder it, so that the signature is checked first.",
      `import hashlib
import hmac
import json

def read(payload, tag, key, now):
    data = json.loads(payload)
    if now >= data["exp"]:
        raise ValueError("expired")
    expected = hmac.new(key, payload, hashlib.sha256).digest()
    if not hmac.compare_digest(tag, expected):
        raise ValueError("bad signature")
    return data

key = b"k"
payload = b'{"exp": 50}'
tag = hmac.new(key, payload, hashlib.sha256).digest()
print(read(payload, tag, key, 10))`, "{'exp': 50}", ["Compute and compare first, then parse."],
      `import hashlib
import hmac
import json

def read(payload, tag, key, now):
    expected = hmac.new(key, payload, hashlib.sha256).digest()
    if not hmac.compare_digest(tag, expected):
        raise ValueError("bad signature")
    data = json.loads(payload)
    if now >= data["exp"]:
        raise ValueError("expired")
    return data

key = b"k"
payload = b'{"exp": 50}'
tag = hmac.new(key, payload, hashlib.sha256).digest()
print(read(payload, tag, key, 10))`, "Nothing from the payload is used until the signature has shown that it is genuine.", { filename: "e3.py", verify: false, reason: "Both orders print the same for a valid token. The difference is in the safety." }),
    ex("complete-digest", "complete", "The safe comparison", "Replace the underscores with the hmac function that compares two digests in constant time. It should print True.",
      `import hmac

print(hmac.___(b"abc", b"abc"))`, "True", ["compare and digest."],
      `import hmac

print(hmac.compare_digest(b"abc", b"abc"))`, "compare_digest takes the same time whatever the position of the first difference.", { filename: "e4.py" }),
    ex("build-signer", "build", "A small signer", "Write sign(text, key) that returns text + \".\" + the HMAC-SHA256 hex digest of text, and unsign(signed, key) that returns the original text if the signature is right, or raises ValueError(\"bad signature\") otherwise, also if there is no dot. Use rpartition on the last dot, since the text may contain dots.",
      `import hashlib
import hmac

def sign(text, key):
    ...

def unsign(signed, key):
    ...

s = sign("a.b.c", b"k")
print(unsign(s, b"k"))`, "a.b.c", ["rpartition(\".\") splits at the last dot.", "compare_digest works on two strings of ASCII characters."],
      `import hashlib
import hmac

def _tag(text, key):
    return hmac.new(key, text.encode(), hashlib.sha256).hexdigest()

def sign(text, key):
    """Return text with a signature after the last dot."""
    return text + "." + _tag(text, key)

def unsign(signed, key):
    """Return the text if the signature is right, or raise ValueError."""
    text, dot, signature = signed.rpartition(".")
    if not dot or not hmac.compare_digest(signature, _tag(text, key)):
        raise ValueError("bad signature")
    return text

s = sign("a.b.c", b"k")
print(unsign(s, b"k"))`, "rpartition splits at the last dot, so the text can hold dots. A missing dot, or a wrong signature, gives the same error, and does not tell an attacker which.", { filename: "e5.py", starter: `import hashlib\nimport hmac\n\n\ndef sign(text, key):\n    """Return text with a signature after the last dot."""\n    ...\n\n\ndef unsign(signed, key):\n    """Return the text if the signature is right, or raise ValueError."""\n    ...`, tests: `def test_roundtrip(self):\n    self.assertEqual(ex.unsign(ex.sign("a.b.c", b"k"), b"k"), "a.b.c")\n\ndef test_wrong_key(self):\n    with self.assertRaises(ValueError):\n        ex.unsign(ex.sign("x", b"k"), b"other")\n\ndef test_tampered_text(self):\n    s = ex.sign("hello", b"k")\n    with self.assertRaises(ValueError):\n        ex.unsign("jello" + s[5:], b"k")\n\ndef test_no_dot(self):\n    with self.assertRaises(ValueError):\n        ex.unsign("nodothere", b"k")\n\ndef test_empty_text(self):\n    self.assertEqual(ex.unsign(ex.sign("", b"k"), b"k"), "")` }),
    ex("challenge-expiring", "challenge", "An expiring signer", "Write issue(value, key, lifetime, now) and check(token, key, now) for a token of the form value|expiry|signature, where the signature covers value|expiry. check returns the value, or raises ValueError(\"expired\") if now is at or past the expiry, or ValueError(\"bad signature\") if the signature is wrong. The value must not contain the | character. Verify the signature before looking at the expiry.",
      `import hashlib
import hmac

def issue(value, key, lifetime, now):
    ...

def check(token, key, now):
    ...

token = issue("ada", b"k", 60, now=100)
print(check(token, b"k", now=150))`, "ada", ["The expiry is an integer.", "rsplit(\"|\", 1) separates the signature."],
      `import hashlib
import hmac

def _tag(body, key):
    return hmac.new(key, body.encode(), hashlib.sha256).hexdigest()

def issue(value, key, lifetime, now):
    """Make a token that is valid for lifetime seconds from now."""
    if "|" in value:
        raise ValueError("value must not contain |")
    body = f"{value}|{int(now + lifetime)}"
    return body + "|" + _tag(body, key)

def check(token, key, now):
    """Return the value of a valid, unexpired token."""
    body, bar, signature = token.rpartition("|")
    if not bar or not hmac.compare_digest(signature, _tag(body, key)):
        raise ValueError("bad signature")
    value, _, expiry = body.rpartition("|")
    if now >= int(expiry):
        raise ValueError("expired")
    return value

token = issue("ada", b"k", 60, now=100)
print(check(token, b"k", now=150))`, "The signature covers both the value and the expiry, so changing the expiry breaks it. The signature is checked first, and only then is the expiry read.", { filename: "e6.py", starter: `import hashlib\nimport hmac\n\n\ndef issue(value, key, lifetime, now):\n    """Make a token that is valid for lifetime seconds from now."""\n    ...\n\n\ndef check(token, key, now):\n    """Return the value of a valid, unexpired token."""\n    ...`, tests: `def test_valid(self):\n    self.assertEqual(ex.check(ex.issue("ada", b"k", 60, now=100), b"k", now=150), "ada")\n\ndef test_expired(self):\n    token = ex.issue("ada", b"k", 60, now=100)\n    with self.assertRaisesRegex(ValueError, "expired"):\n        ex.check(token, b"k", now=160)\n\ndef test_wrong_key(self):\n    token = ex.issue("ada", b"k", 60, now=100)\n    with self.assertRaisesRegex(ValueError, "bad signature"):\n        ex.check(token, b"other", now=150)\n\ndef test_extended_expiry_is_rejected(self):\n    token = ex.issue("ada", b"k", 60, now=100)\n    value, expiry, sig = token.split("|")\n    forged = "|".join([value, "999999", sig])\n    with self.assertRaisesRegex(ValueError, "bad signature"):\n        ex.check(forged, b"k", now=500)` }),
  ],
  takeaways: ["An HMAC proves that data came from a holder of the key and was not changed. It does not hide the data.", "Verify the signature, with compare_digest, before reading or trusting anything in a token.", "Include an expiry in the signed data, and keep lifetimes short.", "Signed tokens can be replayed and are hard to revoke, so plan for both.", "Keep keys long, random, out of the source code, and rotatable."],
  next: { id: "m30-injection", connection: "Next you look at the most common way that programs are attacked: data that is treated as code." },
  references: [{ title: "hmac: keyed-hashing for message authentication", author: "Python Software Foundation", url: "https://docs.python.org/3/library/hmac.html", note: "new, digest and compare_digest." }, { title: "RFC 2104: HMAC", author: "IETF", url: "https://www.rfc-editor.org/rfc/rfc2104", note: "The definition of HMAC." }],
});
