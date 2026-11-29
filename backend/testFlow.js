
const BASE_URL = "http://localhost:5000/api";

// Test account details
const STUDENT_EMAIL = "student@test.com";
const STUDENT_PASSWORD = "Student@123";

const HEAD_EMAIL = "head@clubconnect.com";
const HEAD_PASSWORD = "Head@12345";

const EVENT_TITLE = "Web Development Workshop";

let studentToken = "";
let headToken = "";
let eventId = "";
let registrationId = "";
let certificateCode = "";

async function api(path, method = "GET", token = "", body = null) {
  const headers = { "Content-Type": "application/json" };

  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `HTTP ${response.status}`);
  }

  return data;
}

function pass(message) {
  console.log(`✅ PASS: ${message}`);
}

function fail(message, error) {
  console.log(`❌ FAIL: ${message} — ${error.message}`);
}

function getList(data, keys) {
  for (const key of keys) {
    if (Array.isArray(data[key])) return data[key];
  }
  return [];
}

async function login(email, password) {
  const data = await api("/auth/login", "POST", "", {
    email,
    password
  });

  if (!data.token) throw new Error("Login token not received");
  return data.token;
}

async function runTests() {
  console.log("\n==================================");
  console.log("       CLUBCONNECT API TESTS");
  console.log("==================================\n");

  try {
    // 1. Student Login
    try {
      studentToken = await login(STUDENT_EMAIL, STUDENT_PASSWORD);
      pass("Student Login");
    } catch (error) {
      fail("Student Login", error);
      throw new Error("Student login failed. Stopping tests.");
    }

    // 2. Club Head Login
    try {
      headToken = await login(HEAD_EMAIL, HEAD_PASSWORD);
      pass("Club Head Login");
    } catch (error) {
      fail("Club Head Login", error);
      throw new Error("Club Head login failed. Stopping tests.");
    }

    // 3. Find Event
    try {
      const data = await api("/events");
      const events = getList(data, ["events", "data"]);

      const event = events.find(e => e.title === EVENT_TITLE);

      if (!event) throw new Error(`Event "${EVENT_TITLE}" not found`);

      eventId = event._id;
      pass("Find Web Development Workshop");
    } catch (error) {
      fail("Find Event", error);
      throw new Error("Event not found. Stopping tests.");
    }

    // 4. Student Registration
    try {
      const data = await api(
        "/registrations/my-registrations",
        "GET",
        studentToken
      );

      const registrations = getList(data, ["registrations"]);
      let registration = registrations.find(r =>
        (r.event?._id || r.event) === eventId
      );

      if (!registration) {
        const result = await api(
          `/registrations/${eventId}`,
          "POST",
          studentToken
        );
        registration = result.registration;
      }

      if (!registration?._id) {
        throw new Error("Registration ID not received");
      }

      registrationId = registration._id;
      pass("Student Event Registration");
    } catch (error) {
      fail("Student Event Registration", error);
      throw new Error("Registration failed. Stopping tests.");
    }

    // 5. Mark Attendance
    try {
      const data = await api(
        `/attendance/event/${eventId}`,
        "GET",
        headToken
      );

      const registrations = getList(data, ["registrations"]);
      const matching = registrations.find(r =>
        r._id === registrationId
      );

      if (matching?.attendance === true) {
        pass("Attendance Already Marked");
      } else {
        await api(
          `/attendance/mark/${registrationId}`,
          "PATCH",
          headToken
        );
        pass("Mark Student Attendance");
      }
    } catch (error) {
      fail("Mark Attendance", error);
    }

    // 6. Issue Certificate
    try {
      let certificate;

      try {
        const result = await api(
          `/certificates/issue/${registrationId}`,
          "POST",
          headToken
        );

        certificate = result.certificate || result;
      } catch (error) {
        // If certificate already exists, look it up
        const result = await api(
          "/certificates/my-certificates",
          "GET",
          studentToken
        );

        const certificates = getList(result, ["certificates"]);
        certificate = certificates.find(c =>
          (c.event?._id || c.event) === eventId
        );

        if (!certificate) throw error;
      }

      certificateCode = certificate?.certificateCode;

      if (!certificateCode) {
        throw new Error("Certificate code not found");
      }

      pass("Issue / Find Certificate");
    } catch (error) {
      fail("Issue Certificate", error);
    }

    // 7. Verify Certificate
    if (certificateCode) {
      try {
        await api(`/certificates/verify/${certificateCode}`);
        pass("Verify Certificate");
      } catch (error) {
        fail("Verify Certificate", error);
      }
    }

    // 8. Student Dashboard
    try {
      await api("/dashboard/student", "GET", studentToken);
      pass("Student Dashboard");
    } catch (error) {
      fail("Student Dashboard", error);
    }

    // 9. Leaderboard
    try {
      await api("/leaderboard");
      pass("Leaderboard");
    } catch (error) {
      fail("Leaderboard", error);
    }

  } catch (error) {
    console.log(`\n⚠️ ${error.message}`);
  }

  console.log("\n==================================");
  console.log("         TESTING FINISHED");
  console.log("==================================\n");
}

runTests();
