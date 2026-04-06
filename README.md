# Finance Dashboard UI

A professional, responsive, and interactive Finance Dashboard built purely with HTML, CSS, and vanilla JavaScript. 

## 🚀 Features

- **Authentication UI**: Professional edge-to-edge login landing page with interactive split-screen.
- **Dashboard Overview**: At-a-glance summary of Total Balance, Income, and Expenses.
- **Data Visualizations**: Uses *Chart.js* for Balance trends (Line chart) and Category breakdown (Doughnut chart).
- **Intelligent Insights**: Dynamic extraction of key insights (e.g., Highest spending category).
- **Interactive Transactions**: Search, filter (by type/category), and sort your transaction history.
- **Role-Based UI Simulation**: 
  - *Viewer*: Read-only access state.
  - *Admin*: Add or delete transactions. Use the dropdown in the header to preview roles.
- **Theming**: Light and Dark mode toggle with persistent `LocalStorage` saving.
- **Responsive Layout**: Adapts gracefully to desktop, tablet, and mobile views, including a fully collapsible sidebar.

## 🛠️ Tech Stack

- **HTML5**: Semantic and clean structure.
- **CSS3**: Custom properties (Variables) for theming, CSS Grid/Flexbox for layouts. No external CSS frameworks.
- **Vanilla JavaScript**: State management, DOM manipulation, array filtering/sorting.
- **Chart.js**: (via CDN) For canvas-based chart visualizations.
- **Phosphor Icons**: (via CDN) For crisp, minimal iconography.

## 📦 Setup Instructions

Since this is a vanilla frontend project, no build tools or package managers are required.

1. **Clone or Download** the repository to your local machine.
2. Open the `index.html` file in any modern web browser.
   - *Alternative:* Use VS Code's "Live Server" extension for a better development experience.

## 📂 Project Structure

- `login.html` — The authentication landing page.
- `index.html` — The main dashboard structure and layout.
- `styles.css` — All application styling (layouts, themes, components, login page).
- `app.js` — Core application logic, mock data injection, Chart.js integrations, and sidebar interactions.

## 💡 Using the App

- **Login**: Start from `login.html`. Click the arrow buttons on the image overlay to see the interactive sliding animation. Click "Sign In" or any social button to "log in" to the dashboard.
- **Sidebar Navigation**: Click the `<` icon next to the FinDash logo to collapse the sidebar and maximize workspace. Click "Log Out" at the bottom to return to the login screen.
- **Theme Toggle**: Click the Moon/Sun icon in the top right to switch visual modes.
- **Role Toggle**: Use the dropdown in the header to switch between `Viewer` (default) and `Admin`. When acting as Admin, you gain access to the "Add Transaction" button and deletion commands.
- **Filtering Data**: Use the search bar or dropdowns in the Transactions section to quickly locate specific activities.