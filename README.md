# Student Study Planner

Student Study Planner is a web-based study management system designed to help students organize their studies, manage assignments, create timetables, and track their academic progress.

## Problem Statement

Students often find it difficult to manage different subjects, assignments, deadlines, and study time. They may know what they need to study but struggle to decide what to study first and how much time to spend on each subject.

The Student Study Planner provides a simple platform where students can organize their academic activities and plan their study schedule in one place.

## Objectives

- Help students organize their subjects.
- Allow students to create and manage study schedules.
- Keep track of assignments and deadlines.
- Help students prioritize important academic tasks.
- Allow students to track their study progress.
- Provide a simple and user-friendly dashboard.
- Help students develop better study habits.

## Main Features

### 1. Dashboard

The dashboard provides an overview of the student's study activities.

It includes:

- Total subjects
- Pending assignments
- Upcoming deadlines
- Study sessions
- Weekly progress
- Today's study plan
- Motivational section

### 2. My Subjects

Students can add and manage their subjects.

Each subject can contain information such as:

- Subject name
- Subject code
- Teacher name
- Difficulty level
- Progress percentage
- Exam date

### 3. Study Timetable

Students can create their own timetable according to their classes and personal study routine.

Students can add:

- Subject
- Day
- Study time
- Duration

This allows students to create a timetable that matches their actual schedule.

### 4. Assignments

Students can add and manage assignments.

Information can include:

- Assignment title
- Subject
- Due date
- Priority
- Status

Assignments can also be filtered according to their status.

### 5. Progress Report

The progress section helps students understand their study performance.

It can display:

- Subject progress
- Completed assignments
- Study sessions
- Weekly progress
- Study streak

### 6. Settings

Students can customize some website settings such as:

- Student name
- Theme
- Study preferences

## Technology Used

### Frontend

- HTML5
- CSS3
- JavaScript

### Storage

The current version uses:

- Browser Local Storage

This allows the application to save data in the student's browser without requiring a database.

## Project Structure

```text
studentstudyplanner/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

### index.html

Contains the structure and different sections of the Student Study Planner website.

### style.css

Contains the styling, layout, responsive design, dashboard cards, navigation, modals, and other visual elements.

### script.js

Contains the functionality of the website, including:

- Navigation
- Subject management
- Assignment management
- Timetable management
- Progress calculation
- Local storage
- Search
- Settings
- Dark mode

## How to Run the Project

### Option 1: Using VS Code

1. Open the project folder in Visual Studio Code.
2. Open `index.html`.
3. Use the **Live Server** extension.
4. Right-click `index.html`.
5. Select **Open with Live Server**.
6. The website will open in your browser.

### Option 2: Directly in Browser

You can also open `index.html` directly in a web browser.

## Data Storage

The current version uses browser Local Storage.

This means:

- No database is required.
- Data can be saved locally.
- The project can work without a backend.
- Data is specific to the browser/device being used.

## Future Scope

The project can be improved further by adding:

- User registration and login
- Backend and database
- Cloud data storage
- Student-specific accounts
- Batch and section based academic information
- Registration ID based student lookup
- Automatic academic information
- Notifications and reminders
- Assignment deadline alerts
- Study analytics
- Graphs and charts
- AI-based study recommendations
- Mobile application
- Integration with college academic systems

## Planned Backend

In the future, the project can use a backend and database to store student information securely.

Possible technologies include:

- Node.js
- Express.js
- MySQL
- MongoDB

The backend will allow students to access their data from different devices instead of storing everything only in the browser.

## Academic Information

The project is designed to support students from different courses, semesters, batches, and sections.

The planned system can allow students to find their academic information using:

- Registration ID
- Course
- Semester
- Batch
- Section

Since class timetables can differ between students, the current system allows students to enter their personal timetable manually.

## Project Goal

The main goal of the Student Study Planner is to provide students with a simple and practical platform for managing their studies.

Instead of using separate tools for subjects, assignments, timetables, and progress tracking, students can manage these activities from one place.

## Current Status

The current version is a frontend web application developed using HTML, CSS, and JavaScript.

Current functionality includes:

- Dashboard
- Subject management
- Timetable management
- Assignment management
- Progress tracking
- Search
- Settings
- Local data storage
- Responsive interface
- Dark mode

## Author

**Mayank Pratap Singh**

B.Tech CSE

Student Study Planner Project
