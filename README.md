# Food Rescue App

A web application for managing food rescue operations and donations.

## How to Run the Project

### Method 1: Using VS Code Live Server
1. Open the project in Visual Studio Code
2. Make sure you have the "Live Server" extension installed
3. Click on "Go Live" in the bottom-right corner of VS Code
4. The project will automatically open in your default browser

### Method 2: Direct HTML File
1. Open the project in Visual Studio Code
2. Right-click on `index.html` file
3. Select "Open with Live Server"
4. The project will open in your default browser

## Default Login Credentials
- Admin Password: `foodrescue123`

## Features
- Submit food rescue reports
- Admin dashboard to manage submissions
- Track status of food rescue requests
- Export and import data for backup
- Persistent storage using localStorage
- Mobile-responsive design

## Project Structure
- `index.html` - Main HTML file with the application structure
- `style.css` - CSS styles for the application
- `app.js` - JavaScript code with all the functionality
- `README.md` - Project documentation (this file)

## Data Persistence
- All data is stored in the browser's localStorage
- Use the Export/Import features in the admin dashboard for data backup
- Data persists through page refreshes and browser restarts

## Browser Support
The application works best in modern browsers that support:
- localStorage
- ES6 JavaScript
- Modern CSS features

## Development
To modify the project:
1. Edit `index.html` for structure changes
2. Edit `style.css` for styling changes
3. Edit `app.js` for functionality changes