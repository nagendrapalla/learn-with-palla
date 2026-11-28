// Module 29, Lesson 150: Sockets, TCP and UDP.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m29-sockets", n: 150, module: 29,
  title: "Sockets: TCP, UDP and talking over a network",
  subtitle: "Network basics, the socket module, TCP clients and servers, message framing, UDP datagrams and timeouts",
  intro: "Every network program, from a web browser to a database driver, sits on sockets. A socket is an endpoint for talking to another program, on the same machine or across the world. The socket module gives you the same interface that C programs use. This lesson builds a TCP server and client on your own machine, shows the one thing about TCP that surprises everyone, that it is a stream with no message boundaries, and then compares it with UDP.",
  objectives: ["Explain addresses, ports and the difference between TCP and UDP", "Write a TCP server and client with the socket module", "Explain why TCP needs message framing, and add a length prefix", "Send and receive UDP datagrams", "Use timeouts, and close sockets reliably"],
  parts: [
    part("tcp", "A TCP server and client", 4,
      p("An address is a host and a port. TCP gives a reliable, ordered stream of bytes between two programs. A server creates a socket, binds it to an address, listens, and accepts connections. A client connects. Binding to port 0 lets the operating system choose a free port, and getsockname tells you which, which is the safe way to write tests. Everything here uses 127.0.0.1, the loopback address that never leaves your machine."),
      code(`import socket
import threading

server = socket.socket()
server.bind(("127.0.0.1", 0))
server.listen()
port = server.getsockname()[1]

def serve():
    connection, address = server.accept()
    with connection:
        data = connection.recv(1024)
        connection.sendall(data.upper())

thread = threading.Thread(target=serve)
thread.start()

with socket.create_connection(("127.0.0.1", port)) as client:
    client.sendall(b"hello")
    print(client.recv(1024))

thread.join()
server.close()`, "b'HELLO'", { filename: "tcp_echo.py", note: "The server accepted one connection, shouted the message back, and ended. sendall keeps sending until all the bytes are gone, which send alone does not promise." }),
    ),
    part("framing", "TCP is a stream: message framing", 4,
      p("TCP does not keep your messages apart. Two sends of ab and cd may arrive as one receive of abcd, or four of one byte. recv(n) returns up to n bytes, and fewer is normal. To exchange messages, agree on a format: end each with a newline, or put the length first. A length prefix is the sturdy choice. The receiver reads exactly four bytes for the length, and then exactly that many for the message, in a loop that copes with short reads."),
      code(`import socket
import struct

def send_message(sock, payload):
    sock.sendall(struct.pack(">I", len(payload)) + payload)

def read_exactly(sock, count):
    data = b""
    while len(data) < count:
        chunk = sock.recv(count - len(data))
        if not chunk:
            raise ConnectionError("closed before the message was complete")
        data += chunk
    return data

def receive_message(sock):
    (length,) = struct.unpack(">I", read_exactly(sock, 4))
    return read_exactly(sock, length)

left, right = socket.socketpair()
send_message(left, b"first")
send_message(left, b"second message")
print(receive_message(right), receive_message(right))
left.close()
try:
    receive_message(right)
except ConnectionError as error:
    print("ConnectionError")
right.close()`, `b'first' b'second message'
ConnectionError`, { filename: "framing.py", note: "socketpair gives two connected sockets with no network at all, which is perfect for examples. Two messages were sent back to back and read apart. An empty recv means that the other side has closed." }),
    ),
    part("udp", "UDP: datagrams", 3,
      p("UDP sends separate packets, called datagrams, with no connection, no ordering and no promise of delivery. Each recvfrom returns one whole datagram and the address it came from. It suits things where speed matters more than every packet, such as DNS lookups, games and metrics. Since a datagram can be lost, a receiver that waits needs a timeout."),
      code(`import socket

receiver = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
receiver.bind(("127.0.0.1", 0))
port = receiver.getsockname()[1]

sender = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sender.sendto(b"ping", ("127.0.0.1", port))
data, address = receiver.recvfrom(100)
print(data, address[0])

receiver.settimeout(0.05)
try:
    receiver.recvfrom(100)
except TimeoutError:
    print("nothing more arrived")

sender.close()
receiver.close()`, `b'ping' 127.0.0.1
nothing more arrived`, { filename: "udp_demo.py", note: "One sendto made one datagram, and one recvfrom took it. The second wait ended by the timeout. socket.timeout is the same class as TimeoutError from Python 3.10." }),
      table(["TCP", "UDP"], ["Connection", "Yes", "No"], ["Delivery", "Reliable and ordered", "Best effort"], ["Message boundaries", "None, it is a stream", "Kept, one datagram each"], ["Typical use", "Web, databases, email", "DNS, games, metrics"]),
    ),
  ],
  mistakes: [
    t("Assuming one send is one recv", "TCP is a stream. Frame your messages, and read in a loop."),
    t("Using send instead of sendall", "send may send only part. sendall sends it all."),
    t("Not handling an empty recv", "It means the peer closed. Without a check, the loop spins."),
    t("Hard-coding a port in tests", "It may be in use. Bind to port 0 and ask for the port."),
    t("Never closing sockets", "Use with, or try and finally, so that ports and descriptors are freed."),
  ],
  exercises: [
    ex("predict-pair", "predict", "A socket pair", "What does this print?",
      `import socket

a, b = socket.socketpair()
a.sendall(b"hi")
print(b.recv(10))
a.close()
print(b.recv(10))
b.close()`, "b'hi'\nb''", ["After the other side closes, recv returns nothing."],
      `import socket

a, b = socket.socketpair()
a.sendall(b"hi")
print(b.recv(10))
a.close()
print(b.recv(10))
b.close()`, "An empty bytes object from recv is how a stream says that the other side has closed.", { filename: "e1.py" }),
    ex("predict-pack", "predict", "A length prefix", "What does this print?",
      `import struct

print(struct.pack(">I", 5) + b"hello")`, "b'\\x00\\x00\\x00\\x05hello'", ["Four bytes of length, big-endian."],
      `import struct

print(struct.pack(">I", 5) + b"hello")`, "The prefix tells the receiver that the next five bytes are one message.", { filename: "e2.py" }),
    ex("fix-recv", "fix", "A short read", "recv(5) may return fewer than five bytes. Change read_five so that it keeps reading until it has exactly five bytes.",
      `import socket

def read_five(sock):
    return sock.recv(5)

a, b = socket.socketpair()
a.sendall(b"ab")
a.sendall(b"cde")
print(read_five(b))`, "b'abcde'", ["Loop until the length is reached.", "An empty chunk means closed."],
      `import socket

def read_five(sock):
    data = b""
    while len(data) < 5:
        chunk = sock.recv(5 - len(data))
        if not chunk:
            raise ConnectionError("closed")
        data += chunk
    return data

a, b = socket.socketpair()
a.sendall(b"ab")
a.sendall(b"cde")
print(read_five(b))`, "A loop that asks for only what is missing gives exactly the bytes wanted, however they arrive.", { filename: "e3.py", verify: false, reason: "The starting code may return fewer bytes, depending on timing." }),
    ex("complete-bind", "complete", "Let the system choose the port", "Replace the underscores with the port number that makes the system choose a free port. It should print True.",
      `import socket

s = socket.socket()
s.bind(("127.0.0.1", ___))
print(s.getsockname()[1] > 0)
s.close()`, "True", ["The number that means any."],
      `import socket

s = socket.socket()
s.bind(("127.0.0.1", 0))
print(s.getsockname()[1] > 0)
s.close()`, "Port 0 asks the operating system for an unused port, and getsockname tells you which.", { filename: "e4.py" }),
    ex("build-framed", "build", "Send and receive framed messages", "Write send_msg(sock, data) and recv_msg(sock) that use a 4-byte big-endian length prefix. recv_msg must keep reading until it has the whole message, and return None if the other side closed before a new message began. Messages can be empty.",
      `import socket
import struct

def send_msg(sock, data):
    ...

def recv_msg(sock):
    ...

a, b = socket.socketpair()
send_msg(a, b"one")
send_msg(a, b"")
a.close()
print(recv_msg(b), recv_msg(b), recv_msg(b))`, "b'one' b'' None", ["Read exactly four bytes, and then exactly that many.", "If the first read is empty, return None."],
      `import socket
import struct

def _read(sock, count):
    data = b""
    while len(data) < count:
        chunk = sock.recv(count - len(data))
        if not chunk:
            return None if not data else _incomplete()
        data += chunk
    return data

def _incomplete():
    raise ConnectionError("closed in the middle of a message")

def send_msg(sock, data):
    """Send data with a 4-byte big-endian length in front."""
    sock.sendall(struct.pack(">I", len(data)) + data)

def recv_msg(sock):
    """Receive one framed message, or None if the peer has closed."""
    header = _read(sock, 4)
    if header is None:
        return None
    (length,) = struct.unpack(">I", header)
    if length == 0:
        return b""
    body = _read(sock, length)
    if body is None:
        raise ConnectionError("closed before the message body")
    return body

a, b = socket.socketpair()
send_msg(a, b"one")
send_msg(a, b"")
a.close()
print(recv_msg(b), recv_msg(b), recv_msg(b))`, "A clean close between messages is None, and a close in the middle of a message is an error. The length prefix makes an empty message possible.", { filename: "e5.py", starter: `import socket\nimport struct\n\n\ndef send_msg(sock, data):\n    """Send data with a 4-byte big-endian length in front."""\n    ...\n\n\ndef recv_msg(sock):\n    """Receive one framed message, or None if the peer has closed."""\n    ...`, tests: `def test_roundtrip(self):\n    import socket\n    a, b = socket.socketpair()\n    ex.send_msg(a, b"hello")\n    ex.send_msg(a, b"")\n    a.close()\n    self.assertEqual((ex.recv_msg(b), ex.recv_msg(b), ex.recv_msg(b)), (b"hello", b"", None))\n    b.close()\n\ndef test_large_message(self):\n    import socket, threading\n    a, b = socket.socketpair()\n    data = bytes(range(256)) * 2000\n    t = threading.Thread(target=ex.send_msg, args=(a, data))\n    t.start()\n    self.assertEqual(ex.recv_msg(b), data)\n    t.join()\n    a.close()\n    b.close()\n\ndef test_truncated(self):\n    import socket\n    a, b = socket.socketpair()\n    a.sendall(b"\\x00\\x00\\x00\\x09abc")\n    a.close()\n    with self.assertRaises(ConnectionError):\n        ex.recv_msg(b)\n    b.close()` }),
    ex("challenge-echo", "challenge", "An echo server and client", "Write run_echo(messages) that starts a TCP server in a thread on a free port, which receives framed messages and answers each with the same bytes reversed, and a client that sends each message and collects the answers. run_echo([b\"abc\", b\"xy\"]) is [b'cba', b'yx']. The server stops when the client closes. Reuse the framing from the lesson.",
      `import socket
import struct
import threading

def send_frame(sock, data):
    sock.sendall(struct.pack(">I", len(data)) + data)

def recv_frame(sock):
    header = b""
    while len(header) < 4:
        chunk = sock.recv(4 - len(header))
        if not chunk:
            return None
        header += chunk
    (length,) = struct.unpack(">I", header)
    body = b""
    while len(body) < length:
        body += sock.recv(length - len(body))
    return body

def run_echo(messages):
    ...

print(run_echo([b"abc", b"xy"]))`, "[b'cba', b'yx']", ["Bind to port 0 and read the port.", "The server loops until recv_frame gives None."],
      `import socket
import struct
import threading

def send_frame(sock, data):
    sock.sendall(struct.pack(">I", len(data)) + data)

def recv_frame(sock):
    header = b""
    while len(header) < 4:
        chunk = sock.recv(4 - len(header))
        if not chunk:
            return None
        header += chunk
    (length,) = struct.unpack(">I", header)
    body = b""
    while len(body) < length:
        body += sock.recv(length - len(body))
    return body

def run_echo(messages):
    """Run a reversing echo server and a client, and return the answers."""
    server = socket.socket()
    server.bind(("127.0.0.1", 0))
    server.listen()
    port = server.getsockname()[1]

    def serve():
        connection, _ = server.accept()
        with connection:
            while (message := recv_frame(connection)) is not None:
                send_frame(connection, message[::-1])

    thread = threading.Thread(target=serve)
    thread.start()
    answers = []
    with socket.create_connection(("127.0.0.1", port)) as client:
        for message in messages:
            send_frame(client, message)
            answers.append(recv_frame(client))
    thread.join()
    server.close()
    return answers

print(run_echo([b"abc", b"xy"]))`, "The client closed when it was done, which made the server see None and stop, and join waited for it. The port came from the system, so the test never clashes with another program.", { filename: "e6.py", starter: `import socket\nimport struct\nimport threading\n\n\ndef send_frame(sock, data):\n    sock.sendall(struct.pack(">I", len(data)) + data)\n\n\ndef recv_frame(sock):\n    header = b""\n    while len(header) < 4:\n        chunk = sock.recv(4 - len(header))\n        if not chunk:\n            return None\n        header += chunk\n    (length,) = struct.unpack(">I", header)\n    body = b""\n    while len(body) < length:\n        body += sock.recv(length - len(body))\n    return body\n\n\ndef run_echo(messages):\n    """Run a reversing echo server and a client, and return the answers."""\n    ...`, tests: `def test_answers(self):\n    self.assertEqual(ex.run_echo([b"abc", b"xy"]), [b"cba", b"yx"])\n\ndef test_none(self):\n    self.assertEqual(ex.run_echo([]), [])\n\ndef test_many(self):\n    msgs = [bytes([i]) * i for i in range(1, 20)]\n    self.assertEqual(ex.run_echo(msgs), [m[::-1] for m in msgs])` }),
  ],
  takeaways: ["A socket is an endpoint, an address is a host and a port, and port 0 lets the system choose.", "TCP is a reliable stream with no message boundaries, so frame messages, with a length prefix, and read in loops.", "sendall sends everything, and an empty recv means the peer has closed.", "UDP sends separate best-effort datagrams, and needs timeouts.", "Use with to close sockets, and use 127.0.0.1 and port 0 for examples and tests."],
  next: { id: "m29-http", connection: "Raw sockets are the foundation. Next you meet HTTP, the protocol on top, with the standard library on both sides." },
  references: [{ title: "socket: low-level networking interface", author: "Python Software Foundation", url: "https://docs.python.org/3/library/socket.html", note: "The socket API and the socket HOWTO." }],
});
