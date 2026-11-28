import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m30-interview", module: 30,
  title: "Module 30 interview questions: Advanced Security",
  about: "security in Python",
  basic: [
    a("What is a hash?", "basic", ["A fixed-size fingerprint of data: the same input always gives the same output, a small change gives a very different one, and you cannot go back from the hash to the data."]),
    a("Why shouldn’t you store passwords with plain SHA-256?", "basic", ["It is fast, so an attacker with the stolen hashes can try billions of guesses, and without a salt, equal passwords have equal hashes. Use a salted, slow function, such as scrypt or PBKDF2, or a vetted library."]),
    a("What is SQL injection, and how do you prevent it?", "basic", ["User text that changes the meaning of a query because it was put into the SQL string. Use parameterized queries, with placeholders for values."], code("import sqlite3\n\ndb = sqlite3.connect(':memory:')\ndb.execute('create table t (n text)')\nprint(db.execute('select * from t where n = ?', (\"x' OR '1'='1\",)).fetchall())", "[]")),
    a("What is the difference between random and secrets?", "basic", ["random is a predictable generator for simulations. secrets uses the operating system’s secure source, for tokens, keys and passwords."]),
    a("Why must you never eval user input?", "basic", ["eval runs the text as Python code, so the user can run anything. Use ast.literal_eval for literals, json.loads for data, and validate."]),
  ],
  intermediate: [
    a("What is a salt, and why is it stored with the hash?", "intermediate", ["A random value, unique for each password, that is mixed in before hashing. It makes equal passwords give different hashes and defeats precomputed tables. It is not secret, so it is stored beside the hash, because it is needed to check a password."]),
    a("Why use hmac.compare_digest?", "intermediate", ["A normal comparison stops at the first difference, so its time can reveal how much of a secret was right. compare_digest takes the same time whatever the difference."]),
    a("What does an HMAC prove, and what does it not?", "intermediate", ["That the data was not changed, and that it came from someone with the key. It does not hide the data, prevent replay, or allow revocation by itself."]),
    a("What is path traversal, and how do you prevent it?", "intermediate", ["A name such as ../../etc/passwd that climbs out of the intended folder. Resolve the final path, and check that it is inside the base folder with is_relative_to."]),
    a("How do you prevent HTML injection?", "intermediate", ["Escape text before putting it in HTML, with html.escape, or use a template engine that escapes by default."]),
  ],
  advanced: [
    a("How do you build a signed token with an expiry, and what must you check first?", "advanced", ["Sign the payload, including the expiry, with an HMAC. On receipt, verify the signature first, with compare_digest, and only then parse the payload and check the expiry, because before the check everything inside is attacker-controlled."]),
    a("What are tarfile extraction filters?", "advanced", ["Added by PEP 706. They check each member as it is extracted. filter=\"data\" refuses absolute paths, names that escape the destination, special files and similar dangers. In Python 3.14 it is the default."]),
    a("How do you handle secrets in a program?", "advanced", ["Keep them out of source code and logs, load them from the environment or a secret store, give them the least privilege, and make them rotatable, for instance by accepting a list of keys."]),
    a("What is defence in depth?", "advanced", ["Using several independent layers, such as validation, safe APIs, least privilege, limits and logging, so that if one fails, another still protects. For instance, use a parameterized query even when the input was validated."]),
    a("What risks come with dependencies?", "advanced", ["Each package is code that runs with your rights. Install little, from the official index, pin versions, audit for known vulnerabilities, watch for look-alike names, and update regularly."]),
  ],
  takeaways: ["Explain hashes, salts and slow password hashing.", "Explain HMAC, tokens and what they do not give.", "Name the injection patterns and their safe tools.", "Describe safe archive extraction and secret handling.", "Describe defence in depth."],
  references: [{ title: "hashlib", author: "Python Software Foundation", url: "https://docs.python.org/3/library/hashlib.html", note: "Password hashing functions." }, { title: "OWASP Cheat Sheet Series", author: "OWASP", url: "https://cheatsheetseries.owasp.org/", note: "Current guidance on many security topics." }],
});
