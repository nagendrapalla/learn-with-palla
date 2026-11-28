// Module 18, Lesson 97: datetime, time and calendar.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m18-time-dates", n: 97, module: 18,
  title: "Dates and times: datetime, time and calendar",
  subtitle: "The datetime, time and calendar modules, time zones and formatting",
  intro: "Dates and times look simple until you try to calculate with them. Months have different lengths, years are sometimes leap years, clocks change for daylight saving, and the same moment has a different time on each side of the world. Python’s datetime module handles most of this, and the time and calendar modules cover the rest. This lesson shows you how to make, change, format, parse and compare dates and times, and the rules that keep you out of trouble.",
  objectives: ["Create dates and datetimes and do arithmetic with timedelta", "Format a date as text with strftime and parse text with strptime", "Explain the difference between naive and aware datetimes", "Convert between time zones with timezone and zoneinfo", "Use the time and calendar modules for timing, the epoch and calendar facts"],
  parts: [
    part("date", "Dates and differences", 3,
      p("A date holds a year, month and day. Subtracting two dates gives a timedelta, an amount of time, and adding a timedelta to a date gives another date. The month and year lengths are handled for you."),
      code(`from datetime import date, timedelta

d = date(2024, 2, 29)
print(d, d.year, d.month, d.day)
print(d.strftime("%A, %d %B %Y"))
print(d.isoformat(), d.weekday())
print(d + timedelta(days=1))

gap = date(2024, 3, 1) - date(2024, 2, 1)
print(gap, gap.days)`, `2024-02-29 2024 2 29
Thursday, 29 February 2024
2024-02-29 3
2024-03-01
29 days, 0:00:00 29`, { filename: "date_demo.py", note: "weekday counts Monday as 0, so Thursday is 3. 2024 is a leap year, so February had 29 days, and adding one day to the 29th gave the first of March." }),
      p("There is no month in a timedelta, because months have different lengths. To step by calendar months, use the calendar module to find the length of a month, or a library built for it."),
    ),
    part("datetime", "Date and time together, and text", 4,
      p("A datetime adds the time of day. strftime turns it into text, with format codes starting with %, and strptime does the reverse, parsing text into a datetime with the same codes. For the standard ISO 8601 form, fromisoformat and isoformat are simpler."),
      code(`from datetime import datetime, timedelta

moment = datetime(2025, 1, 31, 14, 30)
print(moment.strftime("%d %b %Y, %H:%M"))

parsed = datetime.strptime("2025-03-09 18:05", "%Y-%m-%d %H:%M")
print(parsed, parsed.hour)
print(datetime.fromisoformat("2025-03-09T18:05:00") == parsed)

print(moment + timedelta(hours=36))
delta = datetime(2025, 3, 1) - datetime(2025, 2, 1, 12)
print(delta, delta.total_seconds())`, `31 Jan 2025, 14:30
2025-03-09 18:05:00 18
True
2025-02-02 02:30:00
27 days, 12:00:00 2376000.0`, { filename: "datetime_demo.py", note: "total_seconds gives the whole difference as a number, which is easier to compare or convert than the days and seconds parts." }),
      table(["Meaning", "Example"], ["%Y", "Four-digit year", "2025"], ["%m, %d", "Month and day, with a leading zero", "03, 09"], ["%H, %M, %S", "Hour (24-hour), minute, second", "18, 05, 00"], ["%A, %a", "Weekday name, full and short", "Sunday, Sun"], ["%B, %b", "Month name, full and short", "March, Mar"], ["%j", "Day of the year", "068"]),
    ),
    part("zones", "Time zones: naive and aware", 4,
      p("A datetime with no time zone is naive. It is only a clock reading, and says nothing about where. A datetime with a tzinfo is aware, and names an exact moment. You cannot mix the two in a calculation, and Python tells you so."),
      code(`from datetime import datetime, timedelta, timezone

utc = datetime(2025, 1, 1, 12, 0, tzinfo=timezone.utc)
india = utc.astimezone(timezone(timedelta(hours=5, minutes=30)))

print(utc.isoformat())
print(india.isoformat())
print(utc == india)

try:
    utc - datetime(2025, 1, 1, 12, 0)
except TypeError:
    print("cannot mix naive and aware")`, `2025-01-01T12:00:00+00:00
2025-01-01T17:30:00+05:30
True
cannot mix naive and aware`, { filename: "zones_demo.py", note: "Both datetimes are the same moment, shown on two clocks, so they compare equal." }),
      p("A fixed offset is not a real place, because places change their offset with daylight saving. For real zones, use zoneinfo, which has the IANA time zone database."),
      code(`from datetime import datetime
from zoneinfo import ZoneInfo

noon = datetime(2025, 1, 1, 12, 0, tzinfo=ZoneInfo("UTC"))
print(noon.astimezone(ZoneInfo("Asia/Kolkata")).strftime("%H:%M %Z"))`, "17:30 IST", { filename: "zoneinfo_demo.py", since: "3.9", note: "On Windows, install the tzdata package with pip so that zoneinfo has the database to read. Linux and macOS have it already." }),
      note("A rule that saves trouble", "Store and calculate in UTC, with aware datetimes, and convert to a local zone only to show something to a person. Naive datetimes are fine for a quick script, and a source of bugs in anything that crosses a time zone."),
    ),
    part("time-calendar", "time and calendar", 3,
      p("The time module works with the system clock. time.time() is seconds since the epoch, the start of 1970 in UTC, and perf_counter and monotonic are the right clocks for measuring how long something takes. calendar answers questions about the calendar itself."),
      code(`import calendar
import time

print(time.gmtime(0).tm_year, time.strftime("%Y-%m-%d", time.gmtime(0)))

start = time.perf_counter()
time.sleep(0.01)
print(time.perf_counter() - start >= 0.005)

print(calendar.isleap(2024), calendar.monthrange(2024, 2)[1])
print(calendar.month_name[3])
print(calendar.month(2025, 1))`, `1970 1970-01-01
True
True 29
March
    January 2025
Mo Tu We Th Fr Sa Su
       1  2  3  4  5
 6  7  8  9 10 11 12
13 14 15 16 17 18 19
20 21 22 23 24 25 26
27 28 29 30 31`, { filename: "time_calendar.py", note: "monthrange gives the first weekday and the number of days of a month, and the second of them is the one used here. calendar.month prints a text calendar." }),
    ),
  ],
  mistakes: [
    t("Mixing naive and aware datetimes", "Subtraction and comparison raise a TypeError. Keep to one kind in a program."),
    t("Using time.time() to measure short durations", "Use time.perf_counter(), which is made for it and is not changed when the clock is adjusted."),
    t("Adding months with timedelta", "There is no months argument. Calculate with calendar.monthrange, or use days."),
    t("Storing local times", "Local times change with daylight saving. Store UTC and convert for display."),
    t("Confusing %m and %M", "%m is the month, %M is the minute."),
  ],
  exercises: [
    ex("predict-delta", "predict", "How many days?", "What does this print?",
      `from datetime import date

print((date(2025, 3, 1) - date(2025, 2, 1)).days)
print((date(2024, 3, 1) - date(2024, 2, 1)).days)`, "28\n29", ["One of these years is a leap year."],
      `from datetime import date

print((date(2025, 3, 1) - date(2025, 2, 1)).days)
print((date(2024, 3, 1) - date(2024, 2, 1)).days)`, "February 2025 has 28 days, and February 2024 has 29.", { filename: "e1.py" }),
    ex("predict-format", "predict", "From datetime to text", "What does this print?",
      `from datetime import datetime

d = datetime(2025, 12, 5, 9, 7)
print(d.strftime("%d/%m/%Y %H:%M"))
print(d.strftime("%a %b %j"))`, "05/12/2025 09:07\nFri Dec 339", ["%j is the day of the year, counting from 1."],
      `from datetime import datetime

d = datetime(2025, 12, 5, 9, 7)
print(d.strftime("%d/%m/%Y %H:%M"))
print(d.strftime("%a %b %j"))`, "5 December 2025 was a Friday, and the 339th day of the year. The codes pad with zeros where they are written with two letters.", { filename: "e2.py" }),
    ex("fix-aware", "fix", "A subtraction that fails", "This raises a TypeError because one datetime is naive and the other aware. Fix it, without changing the second line, so that it prints 3600.0.",
      `from datetime import datetime, timezone

a = datetime(2025, 1, 1, 13, 0, tzinfo=timezone.utc)
b = datetime(2025, 1, 1, 12, 0)
print((a - b).total_seconds())`, "3600.0", ["Make the naive one aware, by giving it the time zone it was meant to be in.", "Use the same zone as a."],
      `from datetime import datetime, timezone

a = datetime(2025, 1, 1, 13, 0, tzinfo=timezone.utc)
b = datetime(2025, 1, 1, 12, 0, tzinfo=timezone.utc)
print((a - b).total_seconds())`, "Both datetimes are now aware, so the subtraction is allowed, and the answer is one hour.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-strptime", "complete", "From text to datetime", "Replace the underscores with the method that parses text into a datetime. It should print 2025-07-04 15:30:00.",
      `from datetime import datetime

moment = datetime.___("04/07/2025 15:30", "%d/%m/%Y %H:%M")
print(moment)`, "2025-07-04 15:30:00", ["Its name is the reverse of strftime: parse, not format."],
      `from datetime import datetime

moment = datetime.strptime("04/07/2025 15:30", "%d/%m/%Y %H:%M")
print(moment)`, "strptime reads text with a format and gives a datetime. The format codes say which part is which.", { filename: "e4.py" }),
    ex("build-age", "build", "Age on a date", "Write age_on(birth, on) that takes two dates as text in the form 2000-02-29 and returns the person’s age in whole years on the second date. The birthday counts on the day itself. age_on(\"2000-02-29\", \"2025-02-28\") is 24.",
      `from datetime import date

def age_on(birth, on):
    ...

print(age_on("2000-02-29", "2025-02-28"), age_on("2000-02-29", "2025-03-01"))`, "24 25", ["date.fromisoformat turns the text into a date.", "Take the difference in years, and subtract one if the birthday has not come yet. Compare (month, day) pairs."],
      `from datetime import date

def age_on(birth, on):
    """Return the age in whole years on the given date."""
    born = date.fromisoformat(birth)
    day = date.fromisoformat(on)
    years = day.year - born.year
    if (day.month, day.day) < (born.month, born.day):
        years -= 1
    return years

print(age_on("2000-02-29", "2025-02-28"), age_on("2000-02-29", "2025-03-01"))`, "Comparing the month and day as a tuple finds whether the birthday has passed in the year, without any trouble with leap days.", { filename: "e5.py", starter: `from datetime import date\n\n\ndef age_on(birth, on):\n    """Return the age in whole years on the given date."""\n    ...`, tests: `def test_before_birthday(self):\n    self.assertEqual(ex.age_on("2000-06-15", "2025-06-14"), 24)\n\ndef test_on_birthday(self):\n    self.assertEqual(ex.age_on("2000-06-15", "2025-06-15"), 25)\n\ndef test_leap_day_birth(self):\n    self.assertEqual(ex.age_on("2000-02-29", "2025-02-28"), 24)\n    self.assertEqual(ex.age_on("2000-02-29", "2025-03-01"), 25)\n\ndef test_newborn(self):\n    self.assertEqual(ex.age_on("2025-01-01", "2025-01-01"), 0)` }),
    ex("challenge-schedule", "challenge", "A schedule across a time zone", "Write meeting_times(start_utc, offsets) where start_utc is a text such as 2025-03-10T15:00 meaning UTC, and offsets is a dictionary of city to its offset from UTC in hours. It returns a dictionary of city to the local time as text in the form 2025-03-10 20:30, using aware datetimes. Offsets may be fractions, such as 5.5.",
      `from datetime import datetime, timedelta, timezone

def meeting_times(start_utc, offsets):
    ...

print(meeting_times("2025-03-10T15:00", {"London": 0, "Delhi": 5.5, "Tokyo": 9}))`, "{'London': '2025-03-10 15:00', 'Delhi': '2025-03-10 20:30', 'Tokyo': '2025-03-11 00:00'}", ["Make the start aware with tzinfo=timezone.utc.", "timezone(timedelta(hours=offset)) makes a fixed zone, and astimezone converts to it."],
      `from datetime import datetime, timedelta, timezone

def meeting_times(start_utc, offsets):
    """Return each city’s local time of a meeting that starts at start_utc."""
    start = datetime.fromisoformat(start_utc).replace(tzinfo=timezone.utc)
    return {
        city: start.astimezone(timezone(timedelta(hours=hours))).strftime("%Y-%m-%d %H:%M")
        for city, hours in offsets.items()
    }

print(meeting_times("2025-03-10T15:00", {"London": 0, "Delhi": 5.5, "Tokyo": 9}))`, "One aware moment is shown on several clocks. Tokyo’s time falls on the next day, which a naive calculation could easily get wrong.", { filename: "e6.py", starter: `from datetime import datetime, timedelta, timezone\n\n\ndef meeting_times(start_utc, offsets):\n    """Return each city’s local time of a meeting that starts at start_utc."""\n    ...`, tests: `def test_times(self):\n    result = ex.meeting_times("2025-03-10T15:00", {"London": 0, "Delhi": 5.5, "Tokyo": 9})\n    self.assertEqual(result, {"London": "2025-03-10 15:00", "Delhi": "2025-03-10 20:30", "Tokyo": "2025-03-11 00:00"})\n\ndef test_negative_offset(self):\n    result = ex.meeting_times("2025-03-10T02:00", {"Lima": -5})\n    self.assertEqual(result, {"Lima": "2025-03-09 21:00"})` }),
  ],
  takeaways: ["date, datetime and timedelta make calendar arithmetic safe, and subtracting dates gives a timedelta.", "strftime formats, strptime parses, and isoformat and fromisoformat handle the standard ISO form.", "Naive datetimes have no zone and cannot be mixed with aware ones. Store UTC, and convert for display.", "timezone gives fixed offsets, and zoneinfo gives real zones with daylight saving.", "time.perf_counter measures durations, and calendar knows leap years and month lengths."],
  next: { id: "m18-math-random", connection: "You can handle dates. Next you calculate with the math, random, secrets, statistics and uuid modules." },
  references: [{ title: "datetime: basic date and time types", author: "Python Software Foundation", url: "https://docs.python.org/3/library/datetime.html", note: "date, datetime, timedelta, timezone and the format codes." }, { title: "zoneinfo: IANA time zone support", author: "Python Software Foundation", url: "https://docs.python.org/3/library/zoneinfo.html", note: "Real time zones, and the tzdata note for Windows." }, { title: "calendar", author: "Python Software Foundation", url: "https://docs.python.org/3/library/calendar.html", note: "isleap, monthrange and text calendars." }],
});
