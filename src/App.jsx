
import { useState } from "react";
import "./App.css";

function App() {
  // PAGE NAVIGATION
  const [page, setPage] = useState("welcome");

  // MEETING DETAILS
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [participants, setParticipants] = useState("");
  const [language, setLanguage] = useState("en-IN");
  const [notes, setNotes] = useState("");
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");

  // MEETING ANALYSIS
  const [summary, setSummary] = useState("");
  const [decisions, setDecisions] = useState("");
  const [keyPoints, setKeyPoints] = useState("");

  // ACTION TRACKER
  const [tasks, setTasks] = useState([]);
  const [taskText, setTaskText] = useState("");
  const [assignee, setAssignee] = useState("");
  const [dueDate, setDueDate] = useState("");

  // EMPLOYEE FOLLOW-UP
  const [missedEmployee, setMissedEmployee] = useState("");
  const [emailRecipient, setEmailRecipient] = useState("");
  const [emailTone, setEmailTone] = useState("Professional");
  const [emailDraft, setEmailDraft] = useState("");
  const [emailSubject, setEmailSubject] = useState("");

  // MEETING INFORMATION CHECKER
  const missingItems = [];

  if (!title.trim()) missingItems.push("Meeting title");
  if (!date) missingItems.push("Meeting date");
  if (!participants.trim()) missingItems.push("Meeting participants");
  if (!notes.trim()) missingItems.push("Meeting notes");

  // VOICE INPUT
  function startVoiceInput() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessage(
        "Voice input is not supported in this browser. Please try Chrome."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
      setMessage("Listening... Speak now.");
    };

    recognition.onresult = (event) => {
      let spokenText = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        spokenText += event.results[i][0].transcript + " ";
      }

      setNotes((previous) =>
        previous + (previous ? " " : "") + spokenText
      );
    };

    recognition.onerror = () => {
      setMessage("Voice input stopped. Please try again.");
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
      window.currentRecognition = recognition;
    } catch {
      setMessage("Unable to start voice input. Please try again.");
      setListening(false);
    }
  }

  function stopVoiceInput() {
    if (window.currentRecognition) {
      window.currentRecognition.stop();
    }

    setListening(false);
    setMessage("Voice recording stopped.");
  }

  // SAVE MEETING
  function saveMeeting() {
    if (!title.trim() || !date || !notes.trim()) {
      setMessage(
        "Please enter the meeting title, date and notes."
      );
      return;
    }

    setMessage("Meeting details saved in this session!");
  }

  // BASIC MEETING ANALYSIS
  function analyzeMeeting() {
    if (!notes.trim()) {
      setMessage("Please enter meeting notes before analysis.");
      setPage("meeting");
      return;
    }

    const sentences = notes
      .split(/[.!?]+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean);

    setSummary(
      sentences.slice(0, 3).join(". ") +
      (sentences.length ? "." : "")
    );

    setKeyPoints(
      sentences
        .map((sentence, index) =>
          `${index + 1}. ${sentence}`
        )
        .join("\n")
    );

    setDecisions(
      "This is a basic analysis preview. Actual AI decision detection will be connected through an AI service later."
    );

    setPage("analysis");
  }

  // ADD TASK
  function addTask() {
    if (
      !taskText.trim() ||
      !assignee.trim() ||
      !dueDate
    ) {
      alert(
        "Please enter the task, employee name and deadline."
      );
      return;
    }

    const newTask = {
      id: Date.now(),
      text: taskText.trim(),
      assignee: assignee.trim(),
      dueDate,
      status: "Pending"
    };

    setTasks((previous) => [...previous, newTask]);

    setTaskText("");
    setAssignee("");
    setDueDate("");
  }

  // UPDATE TASK STATUS
  function updateTaskStatus(id, newStatus) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? { ...task, status: newStatus }
          : task
      )
    );
  }

  // DELETE TASK
  function deleteTask(id) {
    setTasks((previous) =>
      previous.filter((task) => task.id !== id)
    );
  }

  // GENERATE EMPLOYEE FOLLOW-UP EMAIL
  function generateFollowup() {
    if (!missedEmployee.trim()) {
      alert("Please enter the employee name.");
      return;
    }

    const employeeTasks = tasks.filter(
      (task) =>
        task.assignee.toLowerCase() ===
        missedEmployee.trim().toLowerCase()
    );

    const taskDetails = employeeTasks.length
      ? employeeTasks
          .map(
            (task, index) =>
              `${index + 1}. ${task.text}\nDeadline: ${task.dueDate}\nStatus: ${task.status}`
          )
          .join("\n\n")
      : "No tasks are currently assigned to you.";

    const greeting =
      emailTone === "Friendly"
        ? `Hi ${missedEmployee},`
        : emailTone === "Formal"
        ? `Respected ${missedEmployee},`
        : `Dear ${missedEmployee},`;

    const subject =
      `Meeting Follow-up: ${title || "Company Meeting"}`;

    const body = `${greeting}

You missed the meeting "${title || "Company Meeting"}".

MEETING DETAILS:
Date: ${date || "Not provided"}
Participants: ${participants || "Not provided"}

MEETING SUMMARY:
${summary || notes || "Meeting summary is not available yet."}

IMPORTANT DECISIONS:
${decisions || "Please review the meeting notes."}

YOUR ASSIGNED TASKS:
${taskDetails}

Please review the meeting information and complete your responsibilities within the mentioned deadlines.

Regards,
Meet2Action Team`;

    setEmailSubject(subject);
    setEmailDraft(body);
  }

  // COPY EMAIL
  async function copyEmail() {
    const content =
      `Subject: ${emailSubject}\n\n${emailDraft}`;

    try {
      await navigator.clipboard.writeText(content);
      alert("Email copied successfully!");
    } catch {
      alert(
        "Copy was blocked by your browser. Please select and copy the email manually."
      );
    }
  }

  // OPEN GMAIL COMPOSE
  function openGmail() {
    const url =
      "https://mail.google.com/mail/?view=cm&fs=1" +
      "&to=" + encodeURIComponent(emailRecipient) +
      "&su=" + encodeURIComponent(emailSubject) +
      "&body=" + encodeURIComponent(emailDraft);

    window.open(url, "_blank");
  }

  // REPORT STATISTICS
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completionRate = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // TEAM MEMBERS
  const teamMembers = participants
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

  return (
    <div className="app">

      {/* WELCOME PAGE */}

      {page === "welcome" && (
        <section className="welcome-page">

          <nav className="navbar">
            <h2>
              Meet2Action<span> AI</span>
            </h2>
            <p>Smart Meeting Management</p>
          </nav>

          <div className="welcome-content">

            <p className="tagline">
              MEET • UNDERSTAND • ACT
            </p>

            <h1>
              Turn Every Meeting
              <br />
              Into <span>Meaningful Action.</span>
            </h1>

            <p className="welcome-description">
              Never miss important decisions or responsibilities
              again. Meet2Action helps your team understand
              meeting discussions, track assigned tasks and
              stay accountable.
            </p>

            <button
              className="start-button"
              onClick={() => setPage("dashboard")}
            >
              Get Started →
            </button>

            <p className="welcome-note">
              One platform. Clear decisions. Better teamwork.
            </p>

          </div>
        </section>
      )}

      {/* DASHBOARD */}

      {page === "dashboard" && (
        <section className="dashboard">

          <nav className="navbar">
            <h2>
              Meet2Action<span> AI</span>
            </h2>
            <p>Meeting Dashboard</p>
          </nav>

          <div className="dashboard-content">

            <h1>Welcome to Meet2Action!</h1>

            <p>
              Your meeting management workspace is ready.
            </p>

            <div className="dashboard-grid">

              <button
                className="dashboard-card"
                onClick={() => setPage("meeting")}
              >
                <h3>01. Meeting Details</h3>
                <p>
                  Enter meeting information and discussions.
                </p>
                <span>Open Meeting Details →</span>
              </button>

              <button
                className="dashboard-card"
                onClick={() => setPage("analysis")}
              >
                <h3>02. Meeting Analysis</h3>
                <p>
                  View meeting summaries and decisions.
                </p>
                <span>Open Analysis →</span>
              </button>

              <button
                className="dashboard-card"
                onClick={() => setPage("tracker")}
              >
                <h3>03. Action Tracker</h3>
                <p>
                  Assign tasks, owners and deadlines.
                </p>
                <span>Open Action Tracker →</span>
              </button>

              <button
                className="dashboard-card"
                onClick={() => setPage("followup")}
              >
                <h3>04. Employee Follow-up</h3>
                <p>
                  Help absent employees catch up on meetings.
                </p>
                <span>Generate Follow-up Email →</span>
              </button>

              <button
                className="dashboard-card"
                onClick={() => setPage("reports")}
              >
                <h3>05. Reports</h3>
                <p>
                  Review task progress and accountability.
                </p>
                <span>View Reports →</span>
              </button>

              <button
                className="dashboard-card"
                onClick={() => setPage("team")}
              >
                <h3>06. Team Management</h3>
                <p>
                  Organize company employees and responsibilities.
                </p>
                <span>View Team →</span>
              </button>

            </div>
          </div>
        </section>
      )}

      {/* MEETING DETAILS */}

      {page === "meeting" && (
        <section className="dashboard">

          <nav className="navbar">
            <h2>
              Meet2Action<span> AI</span>
            </h2>

            <button onClick={() => setPage("dashboard")}>
              ← Dashboard
            </button>
          </nav>

          <div className="meeting-container">

            <h1>Meeting Details</h1>

            <p>
              Enter the information and discussion from your meeting.
            </p>

            <label>Meeting Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter meeting title"
            />

            <label>Meeting Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            <label>Participants</label>
            <input
              value={participants}
              onChange={(e) => setParticipants(e.target.value)}
              placeholder="Enter employee names separated by commas"
            />

            <label>Meeting Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="en-IN">English</option>
              <option value="te-IN">Telugu</option>
              <option value="hi-IN">Hindi</option>
            </select>

            <label>Meeting Notes / Transcript</label>

            <textarea
              rows="9"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Type or speak your meeting notes here..."
            />

            <div className="voice-buttons">

              {!listening ? (
                <button onClick={startVoiceInput}>
                  🎙 Start Voice Input
                </button>
              ) : (
                <button onClick={stopVoiceInput}>
                  ■ Stop Voice Input
                </button>
              )}

            </div>

            <p className="status-message">{message}</p>

            {/* MISSING INFORMATION DETECTOR */}

            <div className="analysis-card">
              <h2>Meeting Information Checker</h2>

              {missingItems.length === 0 ? (
                <p>All essential meeting information is provided.</p>
              ) : (
                <>
                  <p>
                    The following information is missing:
                  </p>

                  <ul>
                    {missingItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <button
              className="save-button"
              onClick={saveMeeting}
            >
              Save Meeting Details
            </button>

            <button
              className="save-button"
              onClick={analyzeMeeting}
            >
              Analyze Meeting →
            </button>

          </div>
        </section>
      )}

      {/* MEETING ANALYSIS */}

      {page === "analysis" && (
        <section className="dashboard">

          <nav className="navbar">
            <h2>
              Meet2Action<span> AI</span>
            </h2>

            <button onClick={() => setPage("dashboard")}>
              ← Dashboard
            </button>
          </nav>

          <div className="meeting-container">

            <h1>Meeting Analysis</h1>

            <p>
              Review the discussion and important information.
            </p>

            <div className="analysis-card">
              <h2>Meeting Summary</h2>
              <p>
                {summary || "No summary available yet."}
              </p>
            </div>

            <div className="analysis-card">
              <h2>Key Discussion Points</h2>

              <pre>
                {keyPoints || "No key points available yet."}
              </pre>
            </div>

            <div className="analysis-card">
              <h2>Important Decisions</h2>

              <p>
                {decisions || "No decisions available yet."}
              </p>
            </div>

            <button
              className="save-button"
              onClick={() => setPage("tracker")}
            >
              Go to Action Tracker →
            </button>

            <button
              className="save-button"
              onClick={() => setPage("meeting")}
            >
              ← Back to Meeting Notes
            </button>

          </div>
        </section>
      )}

      {/* ACTION TRACKER */}

      {page === "tracker" && (
        <section className="dashboard">

          <nav className="navbar">
            <h2>
              Meet2Action<span> AI</span>
            </h2>

            <button onClick={() => setPage("dashboard")}>
              ← Dashboard
            </button>
          </nav>

          <div className="meeting-container">

            <h1>Action Tracker</h1>

            <p>
              Assign responsibilities and monitor employee progress.
            </p>

            <div className="task-form">

              <h2>Add New Task</h2>

              <label>Task Description</label>

              <input
                value={taskText}
                onChange={(e) => setTaskText(e.target.value)}
                placeholder="Enter the work to be completed"
              />

              <label>Responsible Employee</label>

              <input
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="Enter employee name"
              />

              <label>Deadline</label>

              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />

              <button
                className="save-button"
                onClick={addTask}
              >
                + Add Task
              </button>

            </div>

            <div className="task-list">

              <h2>Assigned Tasks ({tasks.length})</h2>

              {tasks.length === 0 ? (
                <p className="empty-message">
                  No tasks assigned yet. Add your first task above.
                </p>
              ) : (
                tasks.map((task) => (

                  <div className="task-card" key={task.id}>

                    <h3>{task.text}</h3>

                    <p>
                      <strong>Responsible:</strong> {task.assignee}
                    </p>

                    <p>
                      <strong>Deadline:</strong> {task.dueDate}
                    </p>

                    <label>Task Status</label>

                    <select
                      value={task.status}
                      onChange={(e) =>
                        updateTaskStatus(task.id, e.target.value)
                      }
                    >
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>

                    <button
                      className="delete-button"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete Task
                    </button>

                  </div>
                ))
              )}

            </div>

            <button
              className="save-button"
              onClick={() => setPage("dashboard")}
            >
              ← Back to Dashboard
            </button>

          </div>
        </section>
      )}

      {/* EMPLOYEE FOLLOW-UP */}

      {page === "followup" && (
        <section className="dashboard">

          <nav className="navbar">
            <h2>
              Meet2Action<span> AI</span>
            </h2>

            <button onClick={() => setPage("dashboard")}>
              ← Dashboard
            </button>
          </nav>

          <div className="meeting-container">

            <h1>Employee Follow-up</h1>

            <p>
              Generate a meeting follow-up email for an absent employee.
            </p>

            <label>Employee Name</label>

            <input
              value={missedEmployee}
              onChange={(e) => setMissedEmployee(e.target.value)}
              placeholder="Enter employee name"
            />

            <label>Employee Email Address (optional)</label>

            <input
              type="email"
              value={emailRecipient}
              onChange={(e) => setEmailRecipient(e.target.value)}
              placeholder="Enter employee email"
            />

            <label>Email Tone</label>

            <select
              value={emailTone}
              onChange={(e) => setEmailTone(e.target.value)}
            >
              <option>Professional</option>
              <option>Friendly</option>
              <option>Formal</option>
            </select>

            <button
              className="save-button"
              onClick={generateFollowup}
            >
              Generate Follow-up Email
            </button>

            {emailDraft && (
              <div className="analysis-card">

                <h2>Email Preview</h2>

                <label>Subject</label>

                <input
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                />

                <label>Email Message</label>

                <textarea
                  rows="14"
                  value={emailDraft}
                  onChange={(e) => setEmailDraft(e.target.value)}
                />

                <button
                  className="save-button"
                  onClick={copyEmail}
                >
                  Copy Email
                </button>

                <button
                  className="save-button"
                  onClick={openGmail}
                >
                  Open Gmail
                </button>

              </div>
            )}

          </div>
        </section>
      )}

      {/* REPORTS DASHBOARD */}

      {page === "reports" && (
        <section className="dashboard">

          <nav className="navbar">
            <h2>
              Meet2Action<span> AI</span>
            </h2>

            <button onClick={() => setPage("dashboard")}>
              ← Dashboard
            </button>
          </nav>

          <div className="meeting-container">

            <h1>Reports Dashboard</h1>

            <p>
              Monitor employee responsibilities and task progress.
            </p>

            <div className="analysis-card">
              <h2>Total Tasks</h2>
              <h1>{totalTasks}</h1>
            </div>

            <div className="analysis-card">
              <h2>Completed Tasks</h2>
              <h1>{completedTasks}</h1>
            </div>

            <div className="analysis-card">
              <h2>Pending Tasks</h2>
              <h1>{pendingTasks}</h1>
            </div>

            <div className="analysis-card">
              <h2>Tasks In Progress</h2>
              <h1>{inProgressTasks}</h1>
            </div>

            <div className="analysis-card">
              <h2>Overall Completion Rate</h2>
              <h1>{completionRate}%</h1>

              <progress
                value={completionRate}
                max="100"
                style={{ width: "100%" }}
              />
            </div>

            <div className="analysis-card">
              <h2>Employee Accountability</h2>

              {tasks.length === 0 ? (
                <p>No employee tasks available yet.</p>
              ) : (
                tasks.map((task) => (
                  <p key={task.id}>
                    <strong>{task.assignee}</strong> – {task.text}
                    <br />
                    Status: {task.status}
                    <br />
                    Deadline: {task.dueDate}
                  </p>
                ))
              )}
            </div>

            <button
              className="save-button"
              onClick={() => setPage("dashboard")}
            >
              ← Back to Dashboard
            </button>

          </div>
        </section>
      )}

      {/* TEAM MANAGEMENT */}

      {page === "team" && (
        <section className="dashboard">

          <nav className="navbar">
            <h2>
              Meet2Action<span> AI</span>
            </h2>

            <button onClick={() => setPage("dashboard")}>
              ← Dashboard
            </button>
          </nav>

          <div className="meeting-container">

            <h1>Team Management</h1>

            <p>
              View the employees entered in your meeting details.
            </p>

            <div className="analysis-card">

              <h2>Team Members</h2>

              {teamMembers.length === 0 ? (
                <p>
                  No team members added yet. Enter participant names
                  in Meeting Details, separated by commas.
                </p>
              ) : (
                teamMembers.map((member, index) => (
                  <div key={`${member}-${index}`} className="task-card">
                    <h3>{member}</h3>
                    <p>Team Member</p>
                  </div>
                ))
              )}

            </div>

            <button
              className="save-button"
              onClick={() => setPage("meeting")}
            >
              Edit Meeting Participants
            </button>

            <button
              className="save-button"
              onClick={() => setPage("dashboard")}
            >
              ← Back to Dashboard
            </button>

          </div>
        </section>
      )}

    </div>
  );
}

export default App;
