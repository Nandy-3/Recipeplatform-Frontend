# Recipe Share Platform - Frontend

A modern recipe sharing web application built with React.js where users can create, browse, save, and review recipes.

## Features

- User Authentication (Login/Register)
- Create New Recipes
- View Recipe Details
- Save Recipes
- Add Ratings & Reviews
- Profile Page
- Meal Planner
- Embedded YouTube Recipe Videos
- Recipe Search
- Responsive UI

---

## Tech Stack

### Frontend
- React.js
- React Router DOM
- Axios
- Tailwind CSS
- React Icons
- Vite

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- JWT Authentication

---

## Project Structure

```bash
src/
│
├── components/
│   └── Navbar.jsx
│
├── context/
│   └── AuthContext.jsx
│
├── pages/
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Profile.jsx
│   ├── RecipeForm.jsx
│   ├── RecipeDetails.jsx
│   └── MealPlanner.jsx
│
├── App.jsx
├── main.jsx
└── index.css
```

--

## Available Pages

| Route | Description |
|---|---|
| `/` | Home page |
| `/login` | User login |
| `/register` | User registration |
| `/profile/:id` | User profile |
| `/recipe/new` | Create recipe |
| `/recipe/:id` | Recipe details |
| `/meal-planner` | Meal planner |

---

## Recipe Creation Supports

Users can add:

- Recipe title
- Ingredients
- Instructions
- Prep time
- Cook time
- Servings
- Tags
- Recipe image URL
- YouTube video URL

---

## Demo Features

### Recipe Details Page
- Displays recipe image
- Ingredients list
- Cooking steps
- Embedded YouTube video
- Reviews and ratings

### Authentication
- JWT token based login
- Protected recipe creation

---

## Build for Production

```bash
npm run build
```

---

## Deployments

### Frontend
Netlify

### Backend
Render

---

